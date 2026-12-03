/** @packageDocumentation Colophon chart series palettes and token helpers. */

/** Named candidate series palettes behind the `data-chart-palette` attribute. */
export const CPH_CHART_PALETTES = {
  /** "Ledger Ink" — default option. */
  a: {
    name: "Ledger Ink",
    series: ["#33526e", "#3f7d7a", "#b98a3a", "#7d5a72"],
  },
  /** "Warm Archive" — candidate option. */
  b: {
    name: "Warm Archive",
    series: ["#3f5a78", "#35747d", "#c2913f", "#8a5f6d"],
  },
  /** "Graphite Scholar" — candidate option. */
  c: {
    name: "Graphite Scholar",
    series: ["#2e4a62", "#3d6b66", "#a67c34", "#6e4d63"],
  },
} as const;

/** Candidate palette identifiers selectable via `data-chart-palette`. */
export type CphChartPaletteId = keyof typeof CPH_CHART_PALETTES;

/** Token reference for series `index` (0-based) of the active palette. */
export function cphSeriesToken(index: number): string {
  return `var(--cph-series-${index + 1})`;
}

/** Token reference for the categorical fallback series `index` (0-based). */
export function cphSeriesNeutralToken(index: number): string {
  return `var(--cph-series-neutral-${index + 1})`;
}
