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

const componentPackages = packages.filter((pkg) => pkg !== "colophon");

function componentCss(pkg: string): string {
  return readFileSync(path.join(packagesDir, pkg, "src/components.css"), "utf8").trim();
}

describe("component CSS layers", () => {
  it.each(packages)("%s/components.css starts with canonical layer order", (pkg) => {
    const css = componentCss(pkg);
    expect(css).toMatch(layerOrderFirst);
    expect(css.endsWith("}")).toBe(true);
  });

  it("core components.css enters the components layer directly", () => {
    const body = componentCss("colophon").slice(layerOrder.length).trimStart();
    expect(body.startsWith("@layer components {")).toBe(true);
  });

  it.each(componentPackages)(
    "%s/components.css compiles Tailwind utilities from its own source",
    (pkg) => {
      const body = componentCss(pkg).slice(layerOrder.length).trimStart();
      const utilitiesImport =
        '@import "tailwindcss/utilities.css" layer(utilities.package) source(none);';
      const themeReference = '@reference "@nickrobison/colophon/theme.css";';
      const source = '@source "./**/*.{ts,tsx}";';
      const components = "@layer components {";
      for (const directive of [utilitiesImport, themeReference, source, components]) {
        expect(body).toContain(directive);
      }
      expect(body.indexOf(utilitiesImport)).toBeLessThan(body.indexOf(themeReference));
      expect(body.indexOf(themeReference)).toBeLessThan(body.indexOf(source));
      expect(body.indexOf(source)).toBeLessThan(body.indexOf(components));
    },
  );

  it("keeps core base styles in the base layer and scans core source", () => {
    const tokensCss = readFileSync(path.join(import.meta.dirname, "tokens.css"), "utf8");
    expect(tokensCss).toMatch(layerOrderFirst);
    expect(tokensCss.indexOf(layerOrder)).toBeLessThan(tokensCss.indexOf('@import "tailwindcss";'));
    expect(tokensCss).toContain('@import "./theme.css";');
    expect(tokensCss).toContain("@layer base {");
    expect(tokensCss).toContain('@source "../**/*.{ts,tsx}";');
  });
});
