import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { colophonBuildConfigPlugin, regenerateBuildConfig } from "./vite";

const fixturePath = path.resolve(import.meta.dirname, "../tests/fixtures/buildDomain.ts");

describe("colophonBuildConfigPlugin", () => {
  const dirs: string[] = [];

  afterEach(async () => {
    await Promise.all(dirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
  });

  async function setup(config: unknown) {
    const dir = await mkdtemp(path.join(tmpdir(), "colophon-vite-"));
    dirs.push(dir);
    const configFile = path.join(dir, "colophon.config.json");
    await writeFile(configFile, JSON.stringify(config));
    const outputDir = path.join(dir, "out");
    return { configFile, outputDir };
  }

  it("loads a descriptor via the module runner and emits the generated module", async () => {
    const { configFile, outputDir } = await setup({ build: { density: "b" } });
    await regenerateBuildConfig({
      configFile,
      outputDir,
      descriptorModules: [fixturePath],
    });
    const text = await readFile(path.join(outputDir, "colophon.build.config.ts"), "utf8");
    expect(text).toContain("export const buildConfig = {");
    expect(text).toContain('density: "b"');
  });

  it("fails with the domain and path diagnostic for an invalid value", async () => {
    const { configFile, outputDir } = await setup({ build: { density: "c" } });
    await expect(
      regenerateBuildConfig({ configFile, outputDir, descriptorModules: [fixturePath] }),
    ).rejects.toThrow(/build: density/);
  });

  it("plugin buildStart emits the generated module", async () => {
    const { configFile, outputDir } = await setup({ build: { density: "b" } });
    const plugin = colophonBuildConfigPlugin({
      configFile,
      outputDir,
      descriptorModules: [fixturePath],
    });
    const buildStart = (plugin as unknown as { buildStart: () => Promise<void> }).buildStart;
    await buildStart.call(plugin);
    const text = await readFile(path.join(outputDir, "colophon.build.config.ts"), "utf8");
    expect(text).toContain('density: "b"');
  });

  it("plugin buildStart fails for an invalid config", async () => {
    const { configFile, outputDir } = await setup({ build: { density: "c" } });
    const plugin = colophonBuildConfigPlugin({
      configFile,
      outputDir,
      descriptorModules: [fixturePath],
    });
    const buildStart = (plugin as unknown as { buildStart: () => Promise<void> }).buildStart;
    await expect(buildStart.call(plugin)).rejects.toThrow(/build: density/);
  });
  it("skips descriptor exports that are not domains", async () => {
    const { configFile, outputDir } = await setup({ build: { density: "b" } });
    const dir = path.dirname(configFile);
    await writeFile(path.join(dir, "notADomain.ts"), "export const notADomain = 1;\n");
    await regenerateBuildConfig({
      configFile,
      outputDir,
      descriptorModules: [fixturePath, path.join(dir, "notADomain.ts")],
    });
    const text = await readFile(path.join(outputDir, "colophon.build.config.ts"), "utf8");
    expect(text).toContain("export const buildConfig = {");
  });

  it("throws when a descriptor export has no string name", async () => {
    const { configFile, outputDir } = await setup({ build: { density: "b" } });
    const dir = path.dirname(configFile);
    await writeFile(path.join(dir, "badName.ts"), "export const badName = { schema: {} };\n");
    await expect(
      regenerateBuildConfig({
        configFile,
        outputDir,
        descriptorModules: [fixturePath, path.join(dir, "badName.ts")],
      }),
    ).rejects.toThrow(/Domain descriptor must have a string name/);
  });

  it("throws on duplicate domain names", async () => {
    const { configFile, outputDir } = await setup({ build: { density: "b" } });
    const dir = path.dirname(configFile);
    await writeFile(
      path.join(dir, "dup1.ts"),
      "export const dup1 = { name: 'build', schema: {}, build: {} };\n",
    );
    await writeFile(
      path.join(dir, "dup2.ts"),
      "export const dup2 = { name: 'build', schema: {}, build: {} };\n",
    );
    await expect(
      regenerateBuildConfig({
        configFile,
        outputDir,
        descriptorModules: [fixturePath, path.join(dir, "dup1.ts"), path.join(dir, "dup2.ts")],
      }),
    ).rejects.toThrow(/Duplicate domain "build"/);
  });
});
