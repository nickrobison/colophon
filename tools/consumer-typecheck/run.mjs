#!/usr/bin/env node

/**
 * Typechecks Colophon the way a downstream consumer sees it.
 *
 * The workspace typechecks package sources through pnpm symlinks, which can
 * hide issues in installed layouts (types resolved differently, merged config
 * domains, missing consumer dev dependencies). This script packs every
 * publishable package, installs the tarballs into a standalone npm project
 * outside the workspace, and runs `tsc --noEmit` with a browser-consumer
 * tsconfig.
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
    // Windows resolves .cmd shims through the shell; execFileSync throws
    // EINVAL without this because CreateProcess cannot run a batch file.
    shell: isWindows,
    ...options,
  });
}

/**
 * Reads the pnpm catalog so the consumer fixture pins the same versions the
 * workspace uses. The catalog is the single source of truth; hard-coding
 * versions here silently drifts when the catalog moves.
 */
function readCatalog() {
  const catalog = {};
  let inCatalog = false;
  for (const line of readFileSync(join(repoRoot, "pnpm-workspace.yaml"), "utf8").split("\n")) {
    if (/^catalog:\s*$/.test(line)) {
      inCatalog = true;
      continue;
    }
    if (!inCatalog) continue;
    if (/^\S/.test(line)) break;
    const match = line.match(/^\s+("?)([^":]+)\1:\s*(.+?)\s*$/);
    if (!match) continue;
    catalog[match[2]] = match[3].replace(/^["']|["']$/g, "");
  }
  return catalog;
}

const catalog = readCatalog();

/** Pins a catalog range to an exact version for the standalone fixture. */
function catalogVersion(name) {
  const range = catalog[name];
  if (range === undefined) {
    throw new Error(`pnpm-workspace.yaml catalog is missing ${name}`);
  }
  const match = range.match(/\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?/);
  if (!match) {
    throw new Error(`Cannot resolve an exact version for ${name} from "${range}"`);
  }
  return match[0];
}

const typescriptVersion = catalogVersion("typescript");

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
      react: catalogVersion("react"),
      "react-dom": catalogVersion("react-dom"),
    },
    devDependencies: {
      // The fixture tsconfig sets "types": ["node"]. Without a direct
      // devDependency this only resolved through npm hoisting a transitive
      // package, which breaks as soon as that transitive dependency moves.
      "@types/node": catalogVersion("@types/node"),
      "@types/react": catalogVersion("@types/react"),
      "@types/react-dom": catalogVersion("@types/react-dom"),
      typescript: typescriptVersion,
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
    [`consumer TypeScript ${typescriptVersion}`, consumerTsc],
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
