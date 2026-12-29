#!/usr/bin/env node

/**
 * Non-publishing release tooling smoke check.
 *
 * Validates that the Changesets CLI can read repository status, that the
 * configured changelog package resolves, and that status output is well formed.
 * It never runs version or publish commands.
 */

import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

function configuredChangelog() {
  const config = JSON.parse(readFileSync(".changeset/config.json", "utf8"));
  if (config.changelog === false) {
    return undefined;
  }
  const changelog = Array.isArray(config.changelog) ? config.changelog[0] : config.changelog;
  if (typeof changelog !== "string" || changelog.length === 0) {
    throw new Error("Expected .changeset/config.json changelog to be false or a module name.");
  }
  return changelog;
}

const pnpm = process.platform === "win32" ? "pnpm.cmd" : "pnpm";
const tempDir = mkdtempSync(join(tmpdir(), "colophon-release-check-"));

try {
  const changelog = configuredChangelog();
  if (changelog !== undefined) {
    await import(changelog);
  }

  const statusFile = join(tempDir, "status.json");
  execFileSync(
    pnpm,
    ["exec", "changeset", "status", "--since=HEAD", "--allow-no-changes", "--output", statusFile],
    {
      stdio: "inherit",
    },
  );

  const status = JSON.parse(readFileSync(statusFile, "utf8"));
  if (!Array.isArray(status.changesets) || !Array.isArray(status.releases)) {
    throw new Error("Changesets status output is missing changesets or releases arrays.");
  }

  console.log("Changesets CLI, config, and changelog plugin validated without publishing.");
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}
