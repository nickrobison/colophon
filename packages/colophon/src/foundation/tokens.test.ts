import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

import { compile } from "tailwindcss";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const tailwindIndex = readFileSync(require.resolve("tailwindcss/index.css"), "utf8");
const tokensCss = readFileSync(path.join(import.meta.dirname, "tokens.css"), "utf8");
const themeCss = readFileSync(path.join(import.meta.dirname, "theme.css"), "utf8");

// The font imports and `@import "tailwindcss"` are irrelevant to token mapping.
const tokensWithoutImports = [
  themeCss,
  tokensCss
    .split("\n")
    .filter(
      (line) => !line.trimStart().startsWith("@import") && !line.trimStart().startsWith("@source"),
    )
    .join("\n"),
].join("\n");

async function buildUtilities(candidates: string[]): Promise<string> {
  const compiler = await compile(`${tailwindIndex}\n${tokensWithoutImports}`, {
    base: path.dirname(require.resolve("tailwindcss/index.css")),
  });
  return compiler.build(candidates);
}

const darkThemeMarker = '[data-theme="dark"]';
const lightTokenBlock = tokensCss.slice(
  tokensCss.indexOf(":root {"),
  tokensCss.indexOf(darkThemeMarker),
);
const darkTokenBlock = tokensCss.slice(tokensCss.indexOf(darkThemeMarker));

function tokenHex(block: string, name: string): string {
  const match = new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6});`).exec(block);
  const value = match?.[1];
  if (value === undefined) {
    throw new Error(`Missing hex token --${name}`);
  }
  return value.toLowerCase();
}

function tokenSet(block: string) {
  return {
    paper: tokenHex(block, "cph-paper"),
    paperRaised: tokenHex(block, "cph-paper-raised"),
    white: tokenHex(block, "cph-white"),
    onAccent: tokenHex(block, "cph-on-accent"),
    orange: tokenHex(block, "cph-orange"),
    orangeDark: tokenHex(block, "cph-orange-dark"),
    orangeFill: tokenHex(block, "cph-orange-fill"),
    success: tokenHex(block, "cph-success"),
    successSoft: tokenHex(block, "cph-success-soft"),
    successBorder: tokenHex(block, "cph-success-border"),
    successDot: tokenHex(block, "cph-success-dot"),
    sage: tokenHex(block, "cph-sage"),
    sageSoft: tokenHex(block, "cph-sage-soft"),
  };
}

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((index) => {
    const channel = Number.parseInt(hex.slice(index, index + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const [red = 0, green = 0, blue = 0] = channels;
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(foreground: string, background: string): number {
  const lighter = Math.max(luminance(foreground), luminance(background));
  const darker = Math.min(luminance(foreground), luminance(background));
  return (lighter + 0.05) / (darker + 0.05);
}

describe("design tokens as Tailwind utilities", () => {
  it("exposes spacing tokens as spacing and sizing utilities", async () => {
    const css = await buildUtilities(["p-cph-4", "m-cph-4", "gap-cph-4", "w-cph-4"]);

    expect(css).toMatch(/\.p-cph-4\s*{\s*padding: var\(--cph-space-4\);/);
    expect(css).toMatch(/\.m-cph-4\s*{\s*margin: var\(--cph-space-4\);/);
    expect(css).toMatch(/\.gap-cph-4\s*{\s*gap: var\(--cph-space-4\);/);
    expect(css).toMatch(/\.w-cph-4\s*{\s*width: var\(--cph-space-4\);/);
  });

  it("exposes radius tokens as rounded utilities", async () => {
    const css = await buildUtilities(["rounded-cph-sm", "rounded-cph-md"]);

    expect(css).toMatch(/\.rounded-cph-sm\s*{\s*border-radius: var\(--cph-radius-sm\);/);
    expect(css).toMatch(/\.rounded-cph-md\s*{\s*border-radius: var\(--cph-radius-md\);/);
  });

  it("exposes shadow tokens as shadow utilities", async () => {
    const css = await buildUtilities(["shadow-cph-l1", "shadow-cph-l2"]);

    expect(css).toMatch(/\.shadow-cph-l1\s*{\s*--tw-shadow: var\(--cph-shadow-l1\);/);
    expect(css).toMatch(/\.shadow-cph-l2\s*{\s*--tw-shadow: var\(--cph-shadow-l2\);/);
  });

  it("exposes motion tokens as ease and duration utilities", async () => {
    const css = await buildUtilities([
      "ease-cph-out",
      "duration-cph-sm",
      "duration-cph-md",
      "duration-cph-lg",
    ]);

    expect(css).toMatch(
      /\.ease-cph-out\s*{[^}]*transition-timing-function: var\(--cph-ease-out\);/,
    );
    expect(css).toMatch(/\.duration-cph-sm\s*{\s*--tw-duration: var\(--cph-motion-sm\);/);
    expect(css).toMatch(/\.duration-cph-md\s*{\s*--tw-duration: var\(--cph-motion-md\);/);
    expect(css).toMatch(/\.duration-cph-lg\s*{\s*--tw-duration: var\(--cph-motion-lg\);/);
  });

  it("exposes warning tokens as color utilities", async () => {
    const css = await buildUtilities([
      "bg-cph-warning",
      "text-cph-warning",
      "bg-cph-warning-soft",
      "text-cph-warning-soft",
      "border-cph-warning",
      "ring-cph-warning",
      "fill-cph-warning",
      "stroke-cph-warning",
      "bg-cph-warning-dark",
      "text-cph-warning-dark",
    ]);

    expect(css).toMatch(/\.bg-cph-warning\s*{\s*background-color: var\(--cph-warning\);/);
    expect(css).toMatch(/\.bg-cph-warning-soft\s*{\s*background-color: var\(--cph-warning-soft\);/);
    expect(css).toMatch(/\.text-cph-warning\s*{\s*color: var\(--cph-warning\);/);
    expect(css).toMatch(/\.text-cph-warning-soft\s*{\s*color: var\(--cph-warning-soft\);/);
    expect(css).toMatch(/\.border-cph-warning\s*{\s*border-color: var\(--cph-warning\);/);
    expect(css).toMatch(/\.ring-cph-warning\s*{\s*--tw-ring-color: var\(--cph-warning\);/);
    expect(css).toMatch(/\.fill-cph-warning\s*{\s*fill: var\(--cph-warning\);/);
    expect(css).toMatch(/\.stroke-cph-warning\s*{\s*stroke: var\(--cph-warning\);/);
    expect(css).toMatch(/\.bg-cph-warning-dark\s*{\s*background-color: var\(--cph-warning-dark\);/);
    expect(css).toMatch(/\.text-cph-warning-dark\s*{\s*color: var\(--cph-warning-dark\);/);
    expect(css).toContain("--cph-warning: #b45309;");
    expect(css).toContain("--cph-warning-soft: #fdf0d9;");
    expect(css).toContain("--cph-warning-dark: #92400e;");
    expect(css).toContain("--cph-warning: #fbbf24;");
    expect(css).toContain("--cph-warning-dark: #f59e0b;");
    expect(css).toContain("--cph-warning-soft: #3d2b10;");
  });

  it("defines semantic success tokens with accessible light and dark contrast", () => {
    const light = tokenSet(lightTokenBlock);
    const dark = tokenSet(darkTokenBlock);

    // Decorative sage matches the Figma palette and stays separate from success.
    expect(light.sage).toBe("#546e5e");
    expect(light.sageSoft).toBe("#dfe7df");
    expect(dark.sage).toBe("#6b9178");
    expect(dark.sageSoft).toBe("#1a2d21");

    // Status success is its own vivid, dark-tuned role.
    expect(light.success).not.toBe(light.sage);
    expect(dark.success).not.toBe(dark.sage);
    expect(dark.success).not.toBe(light.success);

    for (const [theme, values] of [
      ["light", light],
      ["dark", dark],
    ] as const) {
      expect(
        contrast(values.success, values.successSoft),
        `${theme} success on soft`,
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrast(values.success, values.paper),
        `${theme} success on paper`,
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrast(values.success, values.paperRaised),
        `${theme} success on raised`,
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrast(values.successBorder, values.successSoft),
        `${theme} border on soft`,
      ).toBeGreaterThanOrEqual(3);
      expect(
        contrast(values.successDot, values.successSoft),
        `${theme} dot on soft`,
      ).toBeGreaterThanOrEqual(3);
      expect(
        contrast(values.paperRaised, values.success),
        `${theme} raised text on success fill`,
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("exposes success status tokens and legacy done aliases as color utilities", async () => {
    const css = await buildUtilities([
      "bg-cph-success",
      "text-cph-success",
      "bg-cph-success-soft",
      "border-cph-success-border",
      "bg-cph-success-dot",
      "bg-cph-done",
      "text-cph-done",
      "bg-cph-done-soft",
    ]);

    expect(css).toMatch(/\.bg-cph-success\s*{\s*background-color: var\(--cph-success\);/);
    expect(css).toMatch(/\.text-cph-success\s*{\s*color: var\(--cph-success\);/);
    expect(css).toMatch(/\.bg-cph-success-soft\s*{\s*background-color: var\(--cph-success-soft\);/);
    expect(css).toMatch(
      /\.border-cph-success-border\s*{\s*border-color: var\(--cph-success-border\);/,
    );
    expect(css).toMatch(/\.bg-cph-success-dot\s*{\s*background-color: var\(--cph-success-dot\);/);
    expect(css).toMatch(/\.bg-cph-done\s*{\s*background-color: var\(--cph-success\);/);
    expect(css).toMatch(/\.text-cph-done\s*{\s*color: var\(--cph-success\);/);
    expect(css).toMatch(/\.bg-cph-done-soft\s*{\s*background-color: var\(--cph-success-soft\);/);
  });

  it("keeps Figma orange accents with an accessible filled-surface companion", () => {
    const light = tokenSet(lightTokenBlock);
    const dark = tokenSet(darkTokenBlock);

    // The base accent tokens stay exact Figma values.
    expect(light.orange).toBe("#d85b2a");
    expect(light.orangeDark).toBe("#a53d18");
    expect(dark.orange).toBe("#e0662f");
    expect(dark.orangeDark).toBe("#f07845");
    expect(light.orangeFill).not.toBe(light.orange);
    expect(dark.orangeFill).not.toBe(dark.orange);
    expect(dark.white).toBe(dark.onAccent);

    for (const [theme, values] of [
      ["light", light],
      ["dark", dark],
    ] as const) {
      expect(
        contrast(values.onAccent, values.orangeFill),
        `${theme} on-accent on orange fill`,
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrast(values.white, values.orangeFill),
        `${theme} white on orange fill`,
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrast(values.onAccent, values.orangeDark),
        `${theme} on-accent on orange hover`,
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("exposes semantic accent, surface, and sidebar tokens", async () => {
    const css = await buildUtilities([
      "bg-cph-accent-whisper",
      "bg-cph-accent-fill",
      "text-cph-accent-deep",
      "bg-cph-graphite",
      "text-cph-sidebar-fg",
      "border-cph-on-accent-line",
      "text-cph-error-dark",
    ]);

    expect(css).toMatch(
      /\.bg-cph-accent-whisper\s*{\s*background-color: var\(--cph-orange-whisper\);/,
    );
    expect(css).toMatch(/\.bg-cph-accent-fill\s*{\s*background-color: var\(--cph-orange-fill\);/);
    expect(css).toMatch(/\.text-cph-accent-deep\s*{\s*color: var\(--cph-orange-deep\);/);
    expect(css).toMatch(/\.bg-cph-graphite\s*{\s*background-color: var\(--cph-graphite\);/);
    expect(css).toMatch(/\.text-cph-sidebar-fg\s*{\s*color: var\(--cph-sidebar-fg\);/);
    expect(css).toMatch(/\.text-cph-error-dark\s*{\s*color: var\(--cph-error-dark\);/);
  });

  it("scans package source for utilities in published builds", () => {
    expect(tokensCss).toContain('@source "../**/*.{ts,tsx}";');
  });

  it("keeps density and dark-theme overrides as runtime variables", async () => {
    const css = await buildUtilities(["p-cph-4", "shadow-cph-l1"]);

    // Utilities reference the raw tokens, so `[data-density]` / `[data-theme]`
    // overrides continue to win wherever the utility is applied.
    expect(css).toContain("var(--cph-space-4)");
    expect(css).toContain("var(--cph-shadow-l1)");
    expect(css).toContain('[data-density="compact"]');
    expect(css).toContain('[data-density="dense"]');
    expect(css).toContain('[data-theme="dark"]');
    expect(css).toContain("--cph-space-4: 0.85rem;");
    expect(css).toContain("--cph-shadow-l1: none;");
  });

  it("styles an element with spacing, radius, and shadow utilities", async () => {
    const css = await buildUtilities(["p-cph-4", "rounded-cph-sm", "shadow-cph-l1"]);
    const style = document.createElement("style");
    style.textContent = css;
    document.head.append(style);

    const element = document.createElement("div");
    element.className = "p-cph-4 rounded-cph-sm shadow-cph-l1";
    document.body.append(element);

    const computed = getComputedStyle(element);
    const fontSizePx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const toPx = (rem: number) => `${rem * fontSizePx}px`;
    expect(computed.padding).toBe(toPx(1));
    expect(computed.borderRadius).toBe(toPx(0.25));
    expect(computed.boxShadow).toContain("0px 1px 2px");

    // Density and dark theme are runtime overrides on an ancestor.
    const wrapper = document.createElement("div");
    wrapper.dataset.density = "compact";
    wrapper.dataset.theme = "dark";
    const overridden = document.createElement("div");
    overridden.className = "p-cph-4 shadow-cph-l1";
    wrapper.append(overridden);
    document.body.append(wrapper);

    const overriddenComputed = getComputedStyle(overridden);
    expect(overriddenComputed.padding).toBe(toPx(0.85));
    expect(overriddenComputed.boxShadow).toContain("none");

    element.remove();
    wrapper.remove();
    style.remove();
  });
});
