#!/usr/bin/env node
/**
 * Changed-file mutation runner for CI and local targeted runs.
 *
 * Uses Stryker's built-in incremental mode per package, but narrows the run to
 * changed source files when only source files changed. Test/config/other changes
 * fall back to a full package mutation run.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

interface PackageChanges {
  sources: string[];
  others: boolean;
}

function git(args: string[]): string {
  return execFileSync("git", args, { encoding: "utf8" });
}

function parseArgs(argv: string[]): { base: string } {
  let base = process.env.GITHUB_BASE_REF
    ? `origin/${process.env.GITHUB_BASE_REF}`
    : "origin/master";
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--base") {
      const value = argv[i + 1];
      if (!value) throw new Error("Missing value for --base");
      base = value;
      i++;
    }
  }
  return { base };
}

function hasStrykerScript(pkgDir: string): boolean {
  try {
    const manifest = JSON.parse(readFileSync(path.join(pkgDir, "package.json"), "utf8")) as {
      scripts?: Record<string, string>;
    };
    return typeof manifest.scripts?.stryker === "string";
  } catch {
    return false;
  }
}

function main(): void {
  const { base } = parseArgs(process.argv.slice(2));
  const repo = process.cwd();
  const mergeBase = git(["merge-base", "HEAD", base]).trim();
  const changed = git(["diff", "--name-only", `${mergeBase}...HEAD`])
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const packages = new Map<string, PackageChanges>();
  const sourceRe = /^packages\/([^/]+)\/(src\/.+)$/;
  const testRe = /\.(test|spec)\.|\/__tests__\/|\.stories\./;

  for (const file of changed) {
    if (!file.startsWith("packages/")) continue;
    const abs = path.join(repo, file);
    if (!existsSync(abs)) continue; // deleted
    const match = file.match(sourceRe);
    const pkgMatch = file.match(/^packages\/([^/]+)\//);
    if (!pkgMatch) continue;
    const pkg = pkgMatch[1];
    const entry = packages.get(pkg) ?? { sources: [], others: false };
    if (match && !testRe.test(file)) {
      entry.sources.push(match[2]); // package-relative path
    } else {
      entry.others = true;
    }
    packages.set(pkg, entry);
  }

  let ran = false;
  for (const [pkg, info] of packages) {
    const pkgDir = path.join(repo, "packages", pkg);
    if (!hasStrykerScript(pkgDir)) continue;
    ran = true;

    const mutate = info.sources.length > 0 && !info.others;
    const args = [
      "--filter",
      `./packages/${pkg}`,
      "exec",
      "stryker",
      "run",
      "stryker.incremental.config.mjs",
    ];
    if (mutate) {
      args.push("--mutate", info.sources.join(","));
      console.log(`== ${pkg} mutate (${info.sources.length} file(s))`);
    } else {
      console.log(`== ${pkg} full`);
    }
    execFileSync("pnpm", args, { cwd: repo, stdio: "inherit" });
  }

  if (!ran) {
    console.log("No changed packages with a stryker script.");
  }
}

main();
