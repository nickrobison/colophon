import fs, { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { initRepository } from "es-git";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DEFAULT_MUTATE } from "../config/stryker.config.ts";
import { getChangedMutateFiles, mutateForChangedFiles } from "./changed-mutant";

const dirs: string[] = [];
const signature = {
  name: "Test",
  email: "test@example.com",
  timestamp: 1,
  timezoneOffset: 0,
};

afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

async function createRepo() {
  const dir = mkdtempSync(path.join(tmpdir(), "changed-mutant-"));
  dirs.push(dir);
  fs.mkdirSync(path.join(dir, "packages/foo/src"), { recursive: true });
  fs.writeFileSync(path.join(dir, "packages/foo/src/a.ts"), "export const a = 1;\n");
  fs.writeFileSync(path.join(dir, "packages/foo/src/a.test.ts"), "test();\n");
  const repo = await initRepository(dir, { initialHead: "main" });
  const index = repo.index();
  index.addAll(["packages/foo"]);
  index.write();
  const tree = repo.getTree(index.writeTreeTo(repo));
  const base = repo.commit(tree, "base", {
    updateRef: "HEAD",
    author: signature,
    committer: signature,
  });
  return { dir, repo, base };
}

async function commitChange(
  repo: Awaited<ReturnType<typeof createRepo>>["repo"],
  base: string,
  message: string,
) {
  const index = repo.index();
  index.addAll(["packages/foo"]);
  index.write();
  const tree = repo.getTree(index.writeTreeTo(repo));
  return repo.commit(tree, message, {
    updateRef: "HEAD",
    author: signature,
    committer: signature,
    parents: [base],
  });
}

describe("mutateForChangedFiles", () => {
  it("returns changed source files", () => {
    expect(mutateForChangedFiles(["src/a.ts", "src/nested/b.tsx"])).toEqual([
      "src/a.ts",
      "src/nested/b.tsx",
    ]);
  });

  it("falls back to default mutate globs when tests changed", () => {
    expect(mutateForChangedFiles(["src/a.ts", "src/a.test.ts"])).toEqual(DEFAULT_MUTATE);
  });

  it("falls back to default mutate globs when non-source files changed", () => {
    expect(mutateForChangedFiles(["package.json"])).toEqual(DEFAULT_MUTATE);
  });
});

describe("getChangedMutateFiles", () => {
  it("returns no files when base equals HEAD", async () => {
    const { dir } = await createRepo();
    await expect(
      getChangedMutateFiles({ base: "HEAD", packageDir: path.join(dir, "packages/foo") }),
    ).resolves.toEqual([]);
  });

  it("returns changed source files for the package", async () => {
    const { dir, repo, base } = await createRepo();
    fs.writeFileSync(path.join(dir, "packages/foo/src/a.ts"), "export const a = 2;\n");
    await commitChange(repo, base, "change source");
    await expect(
      getChangedMutateFiles({ base, packageDir: path.join(dir, "packages/foo") }),
    ).resolves.toEqual(["src/a.ts"]);
  });

  it("returns default globs when a test changes", async () => {
    const { dir, repo, base } = await createRepo();
    fs.writeFileSync(path.join(dir, "packages/foo/src/a.test.ts"), "test(); // changed\n");
    await commitChange(repo, base, "change test");
    await expect(
      getChangedMutateFiles({ base, packageDir: path.join(dir, "packages/foo") }),
    ).resolves.toEqual(DEFAULT_MUTATE);
  });

  it("ignores deleted files", async () => {
    const { dir, repo, base } = await createRepo();
    fs.rmSync(path.join(dir, "packages/foo/src/a.ts"));
    const index = repo.index();
    index.removeAll(["packages/foo/src/a.ts"]);
    index.write();
    const tree = repo.getTree(index.writeTreeTo(repo));
    repo.commit(tree, "delete source", {
      updateRef: "HEAD",
      author: signature,
      committer: signature,
      parents: [base],
    });
    await expect(
      getChangedMutateFiles({ base, packageDir: path.join(dir, "packages/foo") }),
    ).resolves.toEqual([]);
  });

  it("reads STRYKER_BASE when no base option is provided", async () => {
    const { dir, repo, base } = await createRepo();
    fs.writeFileSync(path.join(dir, "packages/foo/src/a.ts"), "export const a = 3;\n");
    await commitChange(repo, base, "change source");
    vi.stubEnv("STRYKER_BASE", base);
    try {
      await expect(
        getChangedMutateFiles({ packageDir: path.join(dir, "packages/foo") }),
      ).resolves.toEqual(["src/a.ts"]);
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("rejects when not run from a package", async () => {
    await expect(getChangedMutateFiles({ base: "HEAD", packageDir: "/tmp" })).rejects.toThrow(
      /Expected to run inside a package/,
    );
  });
});
