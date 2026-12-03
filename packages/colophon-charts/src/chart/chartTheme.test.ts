import { describe, expect, it } from "vitest";

import { CPH_CHART_HOST_CLASS, cphChartTheme, cphFocusStyle } from "./chartTheme";

describe("cphChartTheme", () => {
  it("points the TanStack tooltip at the Colophon chart host", () => {
    expect(cphChartTheme().tooltip).toEqual({ className: CPH_CHART_HOST_CLASS });
  });

  it("uses hairline horizontal gridlines and a thin neutral axis line", () => {
    const theme = cphChartTheme();

    expect(theme.scales.x.grid).toBe(false);
    expect(theme.scales.x.axis).toEqual({
      line: { stroke: "var(--cph-chart-axis-baseline)", strokeWidth: 1 },
      ticks: { size: 2, line: { stroke: "var(--cph-chart-axis-baseline)", strokeWidth: 1 } },
      tickLabels: { fontSize: 10 },
    });
    expect(theme.scales.y.grid).toEqual({ stroke: "var(--cph-chart-gridline)", strokeWidth: 1 });
    expect(theme.scales.y.axis).toEqual({
      line: { stroke: "var(--cph-chart-axis-baseline)", strokeWidth: 1 },
      ticks: { size: 2, line: { stroke: "var(--cph-chart-gridline)", strokeWidth: 1 } },
    });
  });
});

describe("cphFocusStyle", () => {
  it("rings the focused point with the accent orange", () => {
    expect(cphFocusStyle()).toEqual({ radius: 4, stroke: "var(--cph-accent)", strokeWidth: 2 });
  });
});
