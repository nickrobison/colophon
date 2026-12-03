import type { CSSProperties, HTMLAttributes } from "react";

import { composeClassName } from "../../utils/composeClassName";

/** The chart type a loading skeleton draws. */
export type CphSkeletonType = "line" | "bar" | "donut" | "scatter" | "heatmap" | "combo";

/** Props for {@link CphChartSkeleton}. */
export interface CphChartSkeletonProps extends HTMLAttributes<HTMLDivElement> {
  /** Marks which loading shape to draw. */
  chartType: CphSkeletonType;
  /** Optional heatmap row count, for the intensity grid. */
  rows?: number;
  /** Optional heatmap column count, for the intensity grid. */
  columns?: number;
}

/**
 * Loading chart state: a pulsing shape in the same silhouette as the chart,
 * so the layout never jumps when data arrives. Never a full-area spinner.
 */
export function CphChartSkeleton({
  chartType,
  rows,
  columns,
  className,
  ...rest
}: CphChartSkeletonProps) {
  const classes = composeClassName("cph-chart-skeleton", className);
  const isHeatmap = chartType === "heatmap";
  let heatmapGrid: CSSProperties | undefined;

  if (isHeatmap) {
    heatmapGrid = {};
    if (rows !== undefined) {
      heatmapGrid.gridTemplateRows = `repeat(${rows}, 1fr)`;
    }
    if (columns !== undefined) {
      heatmapGrid.gridTemplateColumns = `repeat(${columns}, 1fr)`;
    }
  }

  return (
    <div className={classes} data-shape={chartType} {...rest}>
      <div
        aria-hidden="true"
        className="cph-chart-skeleton__marks"
        data-shape={chartType}
        style={heatmapGrid}
      />
    </div>
  );
}
