import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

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

describe("colophonBuildConfigPlugin watcher", () => {
  const dirs: string[] = [];

  afterEach(async () => {
    await Promise.all(dirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
  });

  async function setup() {
    const dir = await mkdtemp(path.join(tmpdir(), "colophon-vite-watcher-"));
    dirs.push(dir);
    const configFile = path.join(dir, "colophon.config.json");
    await writeFile(configFile, JSON.stringify({ build: { density: "b" } }));
    const outputDir = path.join(dir, "out");
    return { configFile, outputDir };
  }

  function installPlugin(options: {
    configFile: string;
    outputDir: string;
    descriptorModules?: readonly string[];
  }) {
    const plugin = colophonBuildConfigPlugin(options);
    const server = { watcher: { on: vi.fn(), add: vi.fn() } };
    (plugin as unknown as { configureServer: (server: unknown) => void }).configureServer(server);
    const onChange = server.watcher.on.mock.calls[0]?.[1] as (file: string) => Promise<void>;
    return { plugin, server, onChange: onChange as (file: string) => Promise<void> };
  }

  it("registers the change listener and watches descriptor modules", async () => {
    const { configFile, outputDir } = await setup();
    const { server } = installPlugin({
      configFile,
      outputDir,
      descriptorModules: [fixturePath],
    });
    expect(server.watcher.on).toHaveBeenCalledWith("change", expect.any(Function));
    expect(server.watcher.add).toHaveBeenCalledWith(fixturePath);
  });

  it("regenerates when the config file changes", async () => {
    const { configFile, outputDir } = await setup();
    const { onChange } = installPlugin({
      configFile,
      outputDir,
      descriptorModules: [fixturePath],
    });
    await onChange(configFile);
    const text = await readFile(path.join(outputDir, "colophon.build.config.ts"), "utf8");
    expect(text).toContain("export const buildConfig = {");
  });

  it("regenerates when a descriptor module changes", async () => {
    const { configFile, outputDir } = await setup();
    const { onChange } = installPlugin({
      configFile,
      outputDir,
      descriptorModules: [fixturePath],
    });
    await onChange(fixturePath);
    const text = await readFile(path.join(outputDir, "colophon.build.config.ts"), "utf8");
    expect(text).toContain("export const buildConfig = {");
  });

  it("does not regenerate for an unrelated file", async () => {
    const { configFile, outputDir } = await setup();
    const { onChange } = installPlugin({
      configFile,
      outputDir,
      descriptorModules: [fixturePath],
    });
    await onChange(path.join(tmpdir(), "other.ts"));
    expect(existsSync(path.join(outputDir, "colophon.build.config.ts"))).toBe(false);
  });

  it("does not throw for unrelated files when no descriptor modules are configured", async () => {
    const { configFile, outputDir } = await setup();
    const { onChange, server } = installPlugin({ configFile, outputDir });
    await expect(onChange(path.join(tmpdir(), "other.ts"))).resolves.toBeUndefined();
    expect(server.watcher.add).not.toHaveBeenCalled();
  });

  it("reports regeneration failures through plugin.error", async () => {
    const { configFile, outputDir } = await setup();
    await writeFile(configFile, "not json");
    const plugin = colophonBuildConfigPlugin({
      configFile,
      outputDir,
      descriptorModules: [fixturePath],
    });
    const error = vi.fn();
    (plugin as unknown as { error: unknown }).error = error;
    const server = { watcher: { on: vi.fn(), add: vi.fn() } };
    (plugin as unknown as { configureServer: (server: unknown) => void }).configureServer(server);
    const onChange = server.watcher.on.mock.calls[0]?.[1] as (file: string) => Promise<void>;
    await onChange(configFile);
    expect(error).toHaveBeenCalled();
  });
});

describe("colophonBuildConfigPlugin metadata", () => {
  it("has the expected name", () => {
    expect(colophonBuildConfigPlugin({}).name).toBe("colophon-build-config");
  });
});
