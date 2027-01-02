#!/usr/bin/env node
/**
 * Changed-file mutation runner for CI and local targeted runs.
 *
 * Uses Stryker's built-in incremental mode per package, but narrows the run to
 * changed source files when only source files changed. Test/config/other changes
 * fall back to a full package mutation run.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import { openRepository } from "es-git";

interface PackageChanges {
  sources: string[];
  others: boolean;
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
    const manifest = JSON.parse(fs.readFileSync(path.join(pkgDir, "package.json"), "utf8")) as {
      scripts?: Record<string, string>;
    };
    return typeof manifest.scripts?.stryker === "string";
  } catch {
    return false;
  }
}

async function changedFiles(repoDir: string, base: string): Promise<string[]> {
  const repo = await openRepository(repoDir);
  const head = repo.head().target();
  if (!head) throw new Error("HEAD has no target");
  const baseOid = repo.revparseSingle(base);
  const mergeBase = repo.getMergeBase(head, baseOid);
  const baseTree = repo.getCommit(mergeBase).tree();
  const headTree = repo.getCommit(head).tree();
  const diff = repo.diffTreeToTree(baseTree, headTree);

  const files: string[] = [];
  for (const delta of diff.deltas()) {
    const file = delta.newFile().path() ?? delta.oldFile().path();
    if (file) files.push(file);
  }
  return files;
}

async function main(): Promise<void> {
  const { base } = parseArgs(process.argv.slice(2));
  const repo = process.cwd();
  const changed = await changedFiles(repo, base);

  const packages = new Map<string, PackageChanges>();
  const sourceRe = /^packages\/([^/]+)\/(src\/.+)$/;
  const testRe = /\.(test|spec)\.|\/__tests__\/|\.stories\./;

  for (const file of changed) {
    if (!file.startsWith("packages/")) continue;
    if (!fs.existsSync(path.join(repo, file))) continue; // deleted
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

await main();
