/** @packageDocumentation Colophon chart theme defaults for TanStack charts. */

import type {
  ChartAxisPresentationOptions,
  ChartGuideLineStyle,
  ChartTooltipOptions,
} from "@tanstack/charts";

/** Host class the TanStack tooltip reads its `--ts-chart-tooltip-*` vars from. */
export const CPH_CHART_HOST_CLASS = "cph-chart-host";

/** Axis + grid presentation subset applied per position scale. */
export interface CphChartScaleTheme {
  /** Grid lines for the scale. `false` hides them. */
  grid?: boolean | ChartGuideLineStyle;
  /** Axis presentation. `false` keeps the scale but omits the visible axis. */
  axis?: false | ChartAxisPresentationOptions;
}

/** Colophon's chart theme: axis, grid, and tooltip defaults for TanStack charts. */
export interface CphChartTheme {
  /** Position scale themes, keyed by scale id. */
  readonly scales: {
    readonly x: CphChartScaleTheme;
    readonly y: CphChartScaleTheme;
  };
  /** TanStack tooltip options; `className` points at the styled host. */
  readonly tooltip: ChartTooltipOptions;
}

/** Hairline gridline / axis baseline colours from the chart tokens. */
const GRIDLINE = "var(--cph-chart-gridline)";
const AXIS_BASELINE = "var(--cph-chart-axis-baseline)";

/**
 * Colophon chart theme: hairline horizontal gridlines, thin neutral axis
 * lines, small tick labels, and the tooltip host class — per the charts spec.
 */
export function cphChartTheme(): CphChartTheme {
  return {
    scales: {
      // Category axis: no gridlines, hairline baseline + small tick labels.
      x: {
        grid: false,
        axis: {
          line: { stroke: AXIS_BASELINE, strokeWidth: 1 },
          ticks: { size: 2, line: { stroke: AXIS_BASELINE, strokeWidth: 1 } },
          tickLabels: { fontSize: 10 },
        },
      },
      // Linear axis: horizontal hairline gridlines only, thin baseline.
      y: {
        grid: { stroke: GRIDLINE, strokeWidth: 1 },
        axis: {
          line: { stroke: AXIS_BASELINE, strokeWidth: 1 },
          ticks: { size: 2, line: { stroke: GRIDLINE, strokeWidth: 1 } },
        },
      },
    },
    tooltip: { className: CPH_CHART_HOST_CLASS },
  };
}

/**
 * Point/bar focus ring options: the system accent orange, matching the
 * `:focus-visible` outline used elsewhere in Colophon.
 */
export function cphFocusStyle() {
  return { radius: 4, stroke: "var(--cph-accent)", strokeWidth: 2 };
}
