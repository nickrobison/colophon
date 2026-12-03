import type { HTMLAttributes } from "react";

/** The chart shape a loading skeleton should draw. */
export type CphSkeletonShape = "bar" | "donut" | "heatmap" | "line" | "scatter";

/** Props for {@link CphChartSkeleton}. */
export interface CphChartSkeletonProps extends HTMLAttributes<HTMLDivElement> {
  /** Marks which loading shape to draw. */
  readonly chartShape?: CphSkeletonShape;
}

/**
 * Loading chart state: a pulsing shape in the same silhouette as the chart,
 * so the layout never jumps when data arrives. Never a full-area spinner.
 */
export function CphChartSkeleton({
  chartShape = "line",
  className,
  ...rest
}: CphChartSkeletonProps) {
  return (
    <div
      className={className ? `cph-chart-skeleton ${className}` : "cph-chart-skeleton"}
      data-shape={chartShape}
      {...rest}
    >
      <div aria-hidden="true" className="cph-chart-skeleton__marks" data-shape={chartShape} />
    </div>
  );
}
