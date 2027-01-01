#!/usr/bin/env node
/**
 * Incremental mutation runner.
 *
 * Stryker's built-in `--incremental` flag only skips already-killed mutants
 * within a single package's report. It does not detect which packages changed
 * or select `--mutate` file lists across the workspace, so this script wraps
 * it: it diffs the current branch against the base, groups changed files by
 * package, and runs either a full Stryker pass (test/config/other changes) or
 * a targeted `--mutate <files>` run (source-only changes).
 *
 * Usage: pnpm run stryker:incremental [--base <ref>]  (default base: origin/master)
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";

// Resolve a binary to an absolute path so we do not rely on PATH resolution
// at exec time (SonarCloud S4036). Falls back to the bare name if not found.
function resolveBin(name) {
  const sep = process.platform === "win32" ? ";" : ":";
  for (const dir of (process.env.PATH || "").split(sep)) {
    if (!dir) continue;
    const candidate = path.join(dir, name);
    if (existsSync(candidate)) return candidate;
  }
  return name;
}

const GIT = resolveBin("git");
const PNPM = resolveBin("pnpm");
const FIXED_PATH = "/usr/local/bin:/usr/bin:/bin";

const REPO = process.cwd();
const args = process.argv.slice(2);
let base = "origin/master";
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--base") base = args[++i];
}

const diffOutput = execFileSync(GIT, ["diff", "--name-only", `${base}...HEAD`], {
  cwd: REPO,
  encoding: "utf8",
  env: { ...process.env, PATH: FIXED_PATH },
});
const changed = diffOutput
  .split("\n")
  .map((line) => line.trim())
  .filter(Boolean);

const packageRe = /^packages\/([^/]+)\//;
const sourceRe = /^packages\/[^/]+\/src\/.+/;
const testRe = /\.(test|spec)\.|\/__tests__\/|\.stories\./;

const packages = new Map();

function ensure(pkg) {
  if (!packages.has(pkg)) packages.set(pkg, { sources: [], others: false });
  return packages.get(pkg);
}

for (const file of changed) {
  try {
    execFileSync(GIT, ["cat-file", "-e", `${base}:${file}`], {
      cwd: REPO,
      stdio: "ignore",
      env: { ...process.env, PATH: FIXED_PATH },
    });
  } catch {
    continue; // deleted file
  }
  const match = file.match(packageRe);
  if (!match) continue; // root-level files do not select any package
  const pkg = match[1];
  const info = ensure(pkg);
  if (sourceRe.test(file) && !testRe.test(file)) {
    info.sources.push(file);
  } else {
    info.others = true;
  }
}

function hasStrykerScript(pkg) {
  try {
    const manifest = JSON.parse(readFileSync(`${REPO}/packages/${pkg}/package.json`, "utf8"));
    return typeof manifest.scripts?.stryker === "string";
  } catch {
    return false;
  }
}

function runFull(pkg) {
  console.log(`== ${pkg} full`);
  execFileSync(PNPM, ["--filter", pkg, "stryker"], {
    cwd: REPO,
    stdio: "inherit",
    env: { ...process.env, PATH: FIXED_PATH },
  });
}

function runMutate(pkg, files) {
  console.log(`== ${pkg} mutate`);
  const strykerArgs = ["--filter", pkg, "stryker", "--mutate", files.join(",")];
  execFileSync(PNPM, strykerArgs, {
    cwd: REPO,
    stdio: "inherit",
    env: { ...process.env, PATH: FIXED_PATH },
  });
}

for (const [pkg, info] of packages) {
  if (!hasStrykerScript(pkg)) continue;
  const mode = info.sources.length > 0 && !info.others ? "mutate" : "full";
  if (mode === "mutate") {
    runMutate(pkg, info.sources);
  } else {
    runFull(pkg);
  }
}
