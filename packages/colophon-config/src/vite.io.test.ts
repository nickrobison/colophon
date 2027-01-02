import { mkdtempSync, writeFileSync } from "node:fs";
import type * as FsPromises from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import type * as Vite from "vite";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("vite", async (importOriginal) => {
  const actual = await importOriginal<typeof Vite>();
  return { ...actual, createServer: vi.fn() };
});

vi.mock("node:fs/promises", async (importOriginal) => {
  const actual = await importOriginal<typeof FsPromises>();
  return {
    ...actual,
    readFile: vi.fn(actual.readFile),
    writeFile: vi.fn(actual.writeFile),
    mkdir: vi.fn(actual.mkdir),
  };
});

import { mkdir, readFile, writeFile } from "node:fs/promises";

import { createServer } from "vite";

import { regenerateBuildConfig } from "./vite";

function fakeViteServer(ssrLoadModuleImpl: () => unknown) {
  return {
    ssrLoadModule: vi.fn(ssrLoadModuleImpl),
    close: vi.fn(async () => {}),
  };
}

describe("regenerateBuildConfig io", () => {
  afterEach(() => {
    vi.mocked(createServer).mockReset();
    vi.mocked(readFile).mockClear();
    vi.mocked(writeFile).mockClear();
    vi.mocked(mkdir).mockClear();
  });

  it("creates the dev server with the expected options and closes it", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "colophon-vite-io-"));
    const configFile = path.join(dir, "colophon.config.json");
    writeFileSync(configFile, JSON.stringify({}));
    const server = fakeViteServer(() => ({}));
    vi.mocked(createServer).mockResolvedValue(server as never);
    const outputDir = path.join(dir, "nested", "out");
    await regenerateBuildConfig({
      configFile,
      outputDir,
      descriptorModules: ["/virtual/fixture.ts"],
    });
    expect(createServer).toHaveBeenCalledWith({
      configFile: false,
      logLevel: "error",
      server: { middlewareMode: true },
    });
    expect(server.ssrLoadModule).toHaveBeenCalledWith("/virtual/fixture.ts");
    expect(server.close).toHaveBeenCalled();
    expect(readFile).toHaveBeenCalledWith(configFile, "utf8");
    expect(writeFile).toHaveBeenCalledWith(
      path.join(outputDir, "colophon.build.config.ts"),
      expect.any(String),
      "utf8",
    );
    expect(mkdir).toHaveBeenCalledWith(outputDir, { recursive: true });
  });

  it("closes the dev server even when loading a descriptor fails", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "colophon-vite-io-"));
    const configFile = path.join(dir, "colophon.config.json");
    writeFileSync(configFile, JSON.stringify({}));
    const server = fakeViteServer(() => {
      throw new Error("boom");
    });
    vi.mocked(createServer).mockResolvedValue(server as never);
    await expect(
      regenerateBuildConfig({
        configFile,
        outputDir: path.join(dir, "out"),
        descriptorModules: ["/virtual/fixture.ts"],
      }),
    ).rejects.toThrow("boom");
    expect(server.close).toHaveBeenCalled();
  });

  it("skips descriptor exports that are not domains", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "colophon-vite-io-"));
    const configFile = path.join(dir, "colophon.config.json");
    writeFileSync(configFile, JSON.stringify({}));
    const server = fakeViteServer(() => ({ notADomain: 1, weird: { foo: 1 } }));
    vi.mocked(createServer).mockResolvedValue(server as never);
    const text = await regenerateBuildConfig({
      configFile,
      outputDir: path.join(dir, "out"),
      descriptorModules: ["/virtual/fixture.ts"],
    });
    expect(text).toContain("import type");
  });

  it("falls back to default config and output paths", async () => {
    const server = fakeViteServer(() => {
      throw new Error("descriptor modules must be empty");
    });
    vi.mocked(createServer).mockResolvedValue(server as never);
    vi.mocked(readFile).mockImplementation(async () => JSON.stringify({}));
    vi.mocked(mkdir).mockImplementation(async () => {});
    vi.mocked(writeFile).mockImplementation(async () => {});
    await regenerateBuildConfig({});
    expect(readFile).toHaveBeenCalledWith("colophon.config.json", "utf8");
    expect(mkdir).toHaveBeenCalledWith(".colophon-build", { recursive: true });
    expect(server.ssrLoadModule).not.toHaveBeenCalled();
    expect(writeFile).toHaveBeenCalledWith(
      path.join(".colophon-build", "colophon.build.config.ts"),
      expect.any(String),
      "utf8",
    );
  });
});
