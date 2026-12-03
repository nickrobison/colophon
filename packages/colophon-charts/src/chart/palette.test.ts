import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { CPH_CHART_PALETTES, cphSeriesNeutralToken, cphSeriesToken } from "./palette";

const tokensCss = readFileSync(path.join(import.meta.dirname, "../chart-tokens.css"), "utf8");

describe("chart palette tokens", () => {
  it("defines the default Ledger Ink series tokens", () => {
    expect(tokensCss).toContain("--cph-series-1: #33526e;");
    expect(tokensCss).toContain("--cph-series-2: #3f7d7a;");
    expect(tokensCss).toContain("--cph-series-3: #b98a3a;");
    expect(tokensCss).toContain("--cph-series-4: #7d5a72;");
  });

  it("defines candidate palettes behind data-chart-palette", () => {
    expect(tokensCss).toContain('[data-chart-palette="b"]');
    expect(tokensCss).toContain('[data-chart-palette="c"]');
    expect(tokensCss).toContain("--cph-series-1: #3f5a78;");
    expect(tokensCss).toContain("--cph-series-2: #35747d;");
    expect(tokensCss).toContain("--cph-series-3: #d29a4e;");
    expect(tokensCss).toContain("--cph-series-4: #9a6a55;");
    expect(tokensCss).toContain("--cph-series-1: #2e4a62;");
    expect(tokensCss).toContain("--cph-series-2: #3d6b66;");
    expect(tokensCss).toContain("--cph-series-3: #8f6c2c;");
    expect(tokensCss).toContain("--cph-series-4: #5d4a52;");
  });

  it("overrides series tokens in dark theme", () => {
    expect(tokensCss).toContain('[data-theme="dark"]');
    expect(tokensCss).toContain("--cph-series-1: #7ea3c0;");
    expect(tokensCss).toContain("--cph-series-2: #6fb3ac;");
    expect(tokensCss).toContain("--cph-series-3: #d9b36a;");
    expect(tokensCss).toContain("--cph-series-4: #b58aa9;");
    expect(tokensCss).toContain('[data-chart-palette="b"][data-theme="dark"]');
    expect(tokensCss).toContain("--cph-series-1: #8fa9cd;");
    expect(tokensCss).toContain("--cph-series-3: #ecc288;");
    expect(tokensCss).toContain('[data-chart-palette="c"][data-theme="dark"]');
    expect(tokensCss).toContain("--cph-series-4: #9a8298;");
  });

  it("derives neutral series tokens from core ink tokens", () => {
    expect(tokensCss).toContain("--cph-series-neutral-1: var(--cph-ink-soft);");
    expect(tokensCss).toContain("--cph-series-neutral-2: var(--cph-ink-faint);");
    expect(tokensCss).toContain("--cph-series-neutral-3: var(--cph-line-dark);");
  });

  it("restyles the TanStack tooltip on the chart host", () => {
    expect(tokensCss).toContain(".cph-chart-host");
    expect(tokensCss).toContain("--ts-chart-tooltip-background: var(--cph-paper-raised);");
    expect(tokensCss).toContain("--ts-chart-tooltip-color: var(--cph-ink);");
    expect(tokensCss).toContain("--ts-chart-tooltip-border: var(--cph-line);");
    expect(tokensCss).toContain("--ts-chart-tooltip-border-radius: var(--cph-radius-md);");
    expect(tokensCss).toContain("--ts-chart-tooltip-shadow: var(--cph-shadow-l2);");
    expect(tokensCss).toContain("--ts-chart-tooltip-font: var(--cph-font-mono);");
    expect(tokensCss).toContain("--ts-chart-tooltip-max-width: 16rem;");
  });
});

describe("chart palette helpers", () => {
  it("maps series indexes to token names", () => {
    expect(cphSeriesToken(0)).toBe("var(--cph-series-1)");
    expect(cphSeriesToken(3)).toBe("var(--cph-series-4)");
    expect(cphSeriesNeutralToken(0)).toBe("var(--cph-series-neutral-1)");
  });

  it("exposes the candidate palette hex maps", () => {
    expect(Object.keys(CPH_CHART_PALETTES)).toEqual(["a", "b", "c"]);
    expect(CPH_CHART_PALETTES.a.series).toHaveLength(4);
    expect(CPH_CHART_PALETTES.b.series).toHaveLength(4);
    expect(CPH_CHART_PALETTES.c.series).toHaveLength(4);
  });
});
