import type { HTMLAttributes } from "react";

import { composeClassName } from "../../utils/composeClassName";

/** The chart type an empty state scaffolds. */
export type CphChartType = "line" | "bar" | "donut" | "scatter" | "heatmap" | "combo";

/** Props for {@link CphChartEmpty}. */
export interface CphChartEmptyProps extends HTMLAttributes<HTMLDivElement> {
  /** Short sentence explaining the empty state. */
  label: string;
  /** Marks which empty axis/gridline scaffolding to render. */
  chartType: CphChartType;
}

/**
 * Empty chart state: the axes and gridlines still render so the reader
 * recognises "no data yet", with a short centred sentence instead of marks.
 * No illustration. The container is a labelled image of the empty shape.
 */
export function CphChartEmpty({ label, chartType, className, ...rest }: CphChartEmptyProps) {
  const classes = composeClassName("cph-chart-empty", className);

  return (
    <div className={classes} data-shape={chartType} role="img" aria-label={label} {...rest}>
      <div aria-hidden="true" className="cph-chart-empty__scaffold" data-shape={chartType} />
      <p className="cph-chart-empty__label">{label}</p>
    </div>
  );
}
