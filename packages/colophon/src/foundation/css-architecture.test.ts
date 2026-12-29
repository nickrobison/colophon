import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const packagesDir = path.resolve(import.meta.dirname, "../../..");
const packages = [
  "colophon",
  "colophon-forms",
  "colophon-table",
  "colophon-notifications",
  "colophon-pdf",
];
const layerOrder = "@layer properties, theme, base, components, utilities;";
const layerOrderFirst = new RegExp(`^${layerOrder.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`);

describe("component CSS layers", () => {
  it.each(packages)("%s/components.css declares layer order before components", (pkg) => {
    const css = readFileSync(path.join(packagesDir, pkg, "src/components.css"), "utf8").trim();
    expect(css).toMatch(layerOrderFirst);
    expect(css.slice(layerOrder.length).trimStart().startsWith("@layer components {")).toBe(true);
    expect(css.endsWith("}")).toBe(true);
  });

  it("keeps core base styles in the base layer", () => {
    const tokensCss = readFileSync(path.join(import.meta.dirname, "tokens.css"), "utf8");
    expect(tokensCss).toMatch(layerOrderFirst);
    expect(tokensCss.indexOf(layerOrder)).toBeLessThan(tokensCss.indexOf('@import "tailwindcss";'));
    expect(tokensCss).toContain("@layer base {");
    expect(tokensCss).toContain('@source "../**/*.{ts,tsx}";');
  });
});
