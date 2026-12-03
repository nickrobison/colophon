import type { HTMLAttributes } from "react";

/** The chart shape a static empty state should draw. */
export type CphChartShape = "bar" | "donut" | "heatmap" | "line" | "scatter";

/** Props for {@link CphChartEmpty}. */
export interface CphChartEmptyProps extends HTMLAttributes<HTMLDivElement> {
  /** Short sentence explaining the empty state. */
  readonly label: string;
  /** Marks which empty axis/gridline scaffolding to render. */
  readonly chartShape?: CphChartShape;
}

/**
 * Empty chart state: the axes and gridlines still render so the reader
 * recognises "no data yet", with a short centred sentence instead of marks.
 * No illustration.
 */
export function CphChartEmpty({
  label,
  chartShape = "line",
  className,
  ...rest
}: CphChartEmptyProps) {
  return (
    <div
      className={className ? `cph-chart-empty ${className}` : "cph-chart-empty"}
      data-shape={chartShape}
      {...rest}
    >
      <div aria-hidden="true" className="cph-chart-empty__scaffold" data-shape={chartShape} />
      <p className="cph-chart-empty__label">{label}</p>
    </div>
  );
}
