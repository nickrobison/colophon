import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import test from "node:test";

import { publishablePackages } from "./packages.mjs";

test("publishablePackages returns publishable package directories in stable order", () => {
  const root = mkdtempSync(join(tmpdir(), "colophon-publishable-packages-"));
  try {
    for (const name of ["zeta", "private-pkg", "alpha", "middle"]) {
      const packageDir = join(root, name);
      mkdirSync(packageDir);
      writeFileSync(
        join(packageDir, "package.json"),
        JSON.stringify({
          name: `@nickrobison/${name}`,
          private: name === "private-pkg",
        }),
      );
    }

    assert.deepEqual(
      publishablePackages(root).map((packageDir) => basename(packageDir)),
      ["alpha", "middle", "zeta"],
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
