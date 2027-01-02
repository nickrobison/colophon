/**
 * Compute Stryker mutate patterns for changed files in the current package.
 *
 * Uses es-git so it works in git worktrees without spawning `git`.
 */
import fs from "node:fs";
import path from "node:path";

import { openRepository } from "es-git";

import { DEFAULT_MUTATE } from "../config/stryker.config.ts";

const testRe = /\.(test|spec)\.|\/__tests__\/|\.stories\./;

function resolveBase(base?: string): string {
  if (base) return base;
  if (process.env.STRYKER_BASE) return process.env.STRYKER_BASE;
  if (process.env.GITHUB_BASE_REF) return `origin/${process.env.GITHUB_BASE_REF}`;
  return "origin/master";
}

async function changedFiles(repoDir: string, base: string): Promise<string[]> {
  const repo = await openRepository(repoDir);
  const head = repo.head().target();
  if (!head) throw new Error("HEAD has no target");
  const baseOid = repo.revparseSingle(base);
  const mergeBase = repo.getMergeBase(head, baseOid);
  const diff = repo.diffTreeToTree(repo.getCommit(mergeBase).tree(), repo.getCommit(head).tree());

  const files: string[] = [];
  for (const delta of diff.deltas()) {
    const file = delta.newFile().path() ?? delta.oldFile().path();
    if (file) files.push(file);
  }
  return files;
}

export async function getChangedMutateFiles(options?: {
  base?: string;
  packageDir?: string;
}): Promise<string[]> {
  const packageDir = options?.packageDir ?? process.cwd();
  const repoDir = path.resolve(packageDir, "../..");
  const pkgRel = path.relative(repoDir, packageDir).replaceAll("\\", "/");
  if (!pkgRel.startsWith("packages/")) {
    throw new Error(`Expected to run inside a package, got: ${packageDir}`);
  }

  const base = resolveBase(options?.base);
  const changed = (await changedFiles(repoDir, base)).filter((file) =>
    file.startsWith(`${pkgRel}/`),
  );

  const packageFiles = changed
    .filter((file) => fs.existsSync(path.join(repoDir, file)))
    .map((file) => file.slice(pkgRel.length + 1));
  if (packageFiles.length === 0) return [];

  return mutateForChangedFiles(packageFiles);
}

export function mutateForChangedFiles(files: readonly string[]): string[] {
  const sources: string[] = [];
  let others = false;
  for (const relative of files) {
    if (relative.startsWith("src/") && !testRe.test(relative)) {
      sources.push(relative);
    } else {
      others = true;
    }
  }
  return sources.length > 0 && !others ? sources : [...DEFAULT_MUTATE];
}
