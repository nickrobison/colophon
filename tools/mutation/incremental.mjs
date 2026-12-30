#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import process from "node:process";

const REPO = execFileSync("git", ["rev-parse", "--show-toplevel"]).toString().trim();
const args = process.argv.slice(2);
let base = "origin/master";
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--base") base = args[++i];
}

const diffOutput = execFileSync("git", ["diff", "--name-only", `${base}...HEAD`], { cwd: REPO, encoding: "utf8" });
const changed = diffOutput.split("\n").map((line) => line.trim()).filter(Boolean);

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
    execFileSync("git", ["cat-file", "-e", `${base}:${file}`], { cwd: REPO, stdio: "ignore" });
  } catch {
    continue; // deleted file
  }
  const match = file.match(packageRe);
  if (!match) {
    ensure("__root__").others = true;
    continue;
  }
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

for (const [pkg, info] of packages) {
  if (!hasStrykerScript(pkg)) continue;
  const mode = info.sources.length > 0 && !info.others ? "mutate" : "full";
  console.log(`== ${pkg} ${mode}`);
  if (mode === "mutate") {
    const args = ["--filter", pkg, "stryker"];
    for (const file of info.sources) args.push("--mutate", file);
    execFileSync("pnpm", args, { cwd: REPO, stdio: "inherit" });
  } else {
    execFileSync("pnpm", ["--filter", pkg, "stryker"], { cwd: REPO, stdio: "inherit" });
  }
}
