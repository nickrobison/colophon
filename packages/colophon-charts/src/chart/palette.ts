/** @packageDocumentation Colophon chart series palettes and token helpers. */

/** The winning series palette: "Ledger Ink". */
export const CPH_CHART_PALETTES = {
  /** "Ledger Ink" — the winning default palette. */
  a: {
    name: "Ledger Ink",
    series: ["#33526e", "#3f7d7a", "#b98a3a", "#7d5a72"],
  },
} as const;

/** Palette identifier for the active (default) series palette. */
export type CphChartPaletteId = keyof typeof CPH_CHART_PALETTES;

/** Token reference for series `index` (0-based) of the active palette. */
export function cphSeriesToken(index: number): string {
  return `var(--cph-series-${index + 1})`;
}

/** Token reference for the categorical fallback series `index` (0-based). */
export function cphSeriesNeutralToken(index: number): string {
  return `var(--cph-series-neutral-${index + 1})`;
}
