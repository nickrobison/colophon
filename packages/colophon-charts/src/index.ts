/** @packageDocumentation Colophon charts package entry point.
   The style entry points are imported by consumers (see the package README):
   `@nickrobison/colophon-charts/chart-tokens.css` and
   `@nickrobison/colophon-charts/components.css`. */

export {
  CphChartFrame,
  type CphChartFrameProps,
} from "./components/ChartFrame/CphChartFrame/CphChartFrame";
export {
  CphChartEmpty,
  type CphChartEmptyProps,
  type CphChartType,
} from "./components/CphChartEmpty/CphChartEmpty";
export {
  CphChartSkeleton,
  type CphChartSkeletonProps,
  type CphSkeletonType,
} from "./components/CphChartSkeleton/CphChartSkeleton";
export {
  CphChartLegend,
  type CphChartLegendProps,
  type CphLegendSeries,
} from "./components/CphChartLegend/CphChartLegend";
export {
  CPH_CHART_HOST_CLASS,
  cphChartTheme,
  cphFocusStyle,
  type CphChartTheme,
} from "./chart/chartTheme";
