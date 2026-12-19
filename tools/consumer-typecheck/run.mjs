#!/usr/bin/env node

/**
 * Typechecks Colophon the way a downstream consumer sees it.
 *
 * The workspace typechecks package sources through pnpm symlinks, which can
 * hide issues in installed layouts (types resolved differently, merged config
 * domains, missing consumer dev dependencies). This script packs every
 * publishable package, installs the tarballs into a standalone npm project
 * outside the workspace, and runs `tsc --noEmit` with a browser-consumer
 * tsconfig that intentionally has no `@types/node`.
 */

import { execFileSync } from "node:child_process";
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(scriptDir, "../..");
const fixtureDir = join(scriptDir, "fixture");
const packagesDir = join(repoRoot, "packages");

const isWindows = process.platform === "win32";
const bin = (name) => (isWindows ? `${name}.cmd` : name);

function run(command, args, options = {}) {
  return execFileSync(command, args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    ...options,
  });
}

function runChecked(command, args, options = {}) {
  try {
    return run(command, args, options);
  } catch (error) {
    const stdout = error.stdout ?? "";
    const stderr = error.stderr ?? "";
    if (stdout) process.stderr.write(stdout);
    if (stderr) process.stderr.write(stderr);
    throw error;
  }
}

function publishablePackages() {
  return readdirSync(packagesDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => join(packagesDir, entry.name))
    .filter((dir) => {
      const manifest = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
      return manifest.private !== true;
    })
    .toSorted();
}

const tempRoot = mkdtempSync(join(tmpdir(), "colophon-consumer-typecheck-"));
const packsDir = join(tempRoot, "packs");
const consumerDir = join(tempRoot, "consumer");

try {
  mkdirSync(packsDir, { recursive: true });
  mkdirSync(consumerDir, { recursive: true });

  const dependencyVersions = {};
  for (const packageDir of publishablePackages()) {
    const manifest = JSON.parse(readFileSync(join(packageDir, "package.json"), "utf8"));
    const before = new Set(readdirSync(packsDir));
    runChecked(bin("pnpm"), ["pack", "--pack-destination", packsDir], { cwd: packageDir });
    const tarball = readdirSync(packsDir).find((file) => !before.has(file));
    if (!tarball) {
      throw new Error(`pnpm pack did not produce a tarball for ${manifest.name}`);
    }
    dependencyVersions[manifest.name] = `file:../packs/${basename(tarball)}`;
  }

  cpSync(join(fixtureDir, "src"), join(consumerDir, "src"), { recursive: true });
  cpSync(join(fixtureDir, "tsconfig.json"), join(consumerDir, "tsconfig.json"));

  const consumerManifest = {
    name: "colophon-consumer-typecheck",
    private: true,
    type: "module",
    dependencies: {
      ...dependencyVersions,
      react: "19.3.1",
      "react-dom": "19.3.1",
    },
    devDependencies: {
      "@types/react": "19.3.3",
      "@types/react-dom": "19.3.0",
      typescript: "5.9.3",
    },
  };
  writeFileSync(
    join(consumerDir, "package.json"),
    `${JSON.stringify(consumerManifest, null, 2)}\n`,
  );

  // npm install gives us a real hoisted consumer layout, unlike the workspace's
  // pnpm symlinks. `--ignore-scripts` keeps installs fast and deterministic.
  runChecked(
    bin("npm"),
    ["install", "--ignore-scripts", "--no-audit", "--no-fund", "--package-lock=false"],
    { cwd: consumerDir, env: { ...process.env, npm_config_update_notifier: "false" } },
  );

  const consumerTsc = join(consumerDir, "node_modules", ".bin", bin("tsc"));
  const workspaceTsc = join(repoRoot, "node_modules", ".bin", bin("tsc"));
  const tsconfig = join(consumerDir, "tsconfig.json");

  const runs = [
    ["consumer TypeScript 5.9.3", consumerTsc],
    ["workspace TypeScript", workspaceTsc],
  ];

  for (const [label, tsc] of runs) {
    try {
      run(tsc, ["--noEmit", "-p", tsconfig], { cwd: consumerDir });
      console.log(`✓ ${label}: consumer typecheck passed`);
    } catch (error) {
      console.error(`✗ ${label}: consumer typecheck failed`);
      if (error.stdout) process.stderr.write(error.stdout);
      if (error.stderr) process.stderr.write(error.stderr);
      process.exitCode = 1;
    }
  }
} finally {
  if (process.env.KEEP_CONSUMER_TMP === "1") {
    console.error(`Consumer typecheck workspace kept at ${tempRoot}`);
  } else {
    rmSync(tempRoot, { recursive: true, force: true });
  }
}
