import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export function publishablePackages(packagesDir) {
  return readdirSync(packagesDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => join(packagesDir, entry.name))
    .filter((dir) => {
      const manifest = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
      return manifest.private !== true;
    })
    .toSorted((a, b) => a.localeCompare(b));
}
