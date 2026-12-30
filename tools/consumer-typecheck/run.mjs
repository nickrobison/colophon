#!/usr/bin/env node

/**
 * Checks Colophon the way a downstream consumer sees it.
 *
 * The workspace typechecks package sources through pnpm symlinks, which can
 * hide issues in installed layouts (types resolved differently, merged config
 * domains, missing consumer dev dependencies). This script packs every
 * publishable package, installs the tarballs into a standalone npm project
 * outside the workspace, runs `tsc --noEmit` with a browser-consumer tsconfig,
 * and builds the packed CSS through Vite + Tailwind in both foundation-first
 * and component-first import orders.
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

import {
  findCascadeOrderErrors,
  findPackedFeatureErrors,
  findUncompiledTailwindDirectiveErrors,
} from "./css.mjs";
import { publishablePackages } from "./packages.mjs";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(scriptDir, "../..");
const fixtureDir = join(scriptDir, "fixture");
const packagesDir = join(repoRoot, "packages");

const isWindows = process.platform === "win32";
const bin = (name) => (isWindows ? `${name}.cmd` : name);

function installedVersion(name) {
  const manifestPath = join(repoRoot, "node_modules", name, "package.json");
  return JSON.parse(readFileSync(manifestPath, "utf8")).version;
}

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

const tempRoot = mkdtempSync(join(tmpdir(), "colophon-consumer-typecheck-"));
const packsDir = join(tempRoot, "packs");
const consumerDir = join(tempRoot, "consumer");

try {
  mkdirSync(packsDir, { recursive: true });
  mkdirSync(consumerDir, { recursive: true });

  const dependencyVersions = {};
  for (const packageDir of publishablePackages(packagesDir)) {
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
  const cssDir = join(consumerDir, "css");
  cpSync(join(fixtureDir, "css"), cssDir, { recursive: true });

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
      "@tailwindcss/vite": installedVersion("@tailwindcss/vite"),
      "@types/react": "19.3.3",
      "@types/react-dom": "19.3.0",
      tailwindcss: installedVersion("tailwindcss"),
      typescript: "5.9.3",
      vite: installedVersion("vite"),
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

  const vite = join(consumerDir, "node_modules", ".bin", bin("vite"));
  for (const order of ["normal", "reverse"]) {
    const outDir = join(cssDir, `dist-${order}`);
    runChecked(vite, ["build", "--config", join(cssDir, "vite.config.mjs")], {
      cwd: consumerDir,
      env: {
        ...process.env,
        COLOPHON_CSS_ENTRY: join(cssDir, `${order}.js`),
        COLOPHON_CSS_OUT_DIR: outDir,
      },
    });
    const assetsDir = join(outDir, "assets");
    const cssFile = readdirSync(assetsDir).find((file) => file.endsWith(".css"));
    if (!cssFile) {
      throw new Error(`Vite did not emit a CSS asset for ${order} import order`);
    }
    const css = readFileSync(join(assetsDir, cssFile), "utf8");
    const cssErrors = [
      ...findCascadeOrderErrors(css),
      ...findPackedFeatureErrors(css),
      ...findUncompiledTailwindDirectiveErrors(css),
    ];
    if (cssErrors.length > 0) {
      throw new Error(
        `Packed consumer CSS failed for ${order} import order:\n${cssErrors.join("\n")}`,
      );
    }
    console.log(`✓ packed consumer CSS (${order} import order): cascade validated`);
  }
} finally {
  if (process.env.KEEP_CONSUMER_TMP === "1") {
    console.error(`Consumer typecheck workspace kept at ${tempRoot}`);
  } else {
    rmSync(tempRoot, { recursive: true, force: true });
  }
}
