#!/usr/bin/env node
/**
 * Print Stryker --mutate patterns for changed files in the current package.
 *
 * Usage:
 *   node --experimental-strip-types changed-mutate.ts [--base <ref>]
 *
 * Outputs a comma-separated mutate list to stdout:
 * - changed source files (package-relative) when only source files changed
 * - default src mutate glob when tests/config/other package files changed
 * - empty output when no files changed in this package
 */
import fs from "node:fs";
import path from "node:path";

import { openRepository } from "es-git";

function parseArgs(argv: string[]): { base: string } {
  let base =
    process.env.STRYKER_BASE ??
    (process.env.GITHUB_BASE_REF ? `origin/${process.env.GITHUB_BASE_REF}` : "origin/master");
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

async function main(): Promise<void> {
  const { base } = parseArgs(process.argv.slice(2));
  const pkgDir = process.cwd();
  const repoDir = path.resolve(pkgDir, "../..");
  const pkgRel = path.relative(repoDir, pkgDir).replaceAll("\\", "/");
  if (!pkgRel.startsWith("packages/")) {
    throw new Error(`Expected to run inside a package, got: ${pkgDir}`);
  }

  const changed = (await changedFiles(repoDir, base))
    .filter((file) => file.startsWith(`${pkgRel}/`))
    .filter((file) => fs.existsSync(path.join(repoDir, file)));

  if (changed.length === 0) return;

  const sourceRe = new RegExp(`^${pkgRel}/(src/.+)$`);
  const testRe = /\.(test|spec)\.|\/__tests__\/|\.stories\./;
  const sources: string[] = [];
  let others = false;

  for (const file of changed) {
    const match = file.match(sourceRe);
    if (match && !testRe.test(file)) {
      sources.push(match[1]);
    } else {
      others = true;
    }
  }

  const mutate = sources.length > 0 && !others ? sources.join(",") : "src/**/*.{ts,tsx}";
  process.stdout.write(mutate);
}

await main();
