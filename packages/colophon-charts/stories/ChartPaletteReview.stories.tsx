import { CphProvider } from "@nickrobison/colophon";
import type { Meta, StoryObj } from "@storybook/react";
import { barY, defineChart, lineY } from "@tanstack/charts";
import { polar, pie, radialArc } from "@tanstack/charts/polar";
import { Chart } from "@tanstack/charts/react";
import { scaleBand } from "@tanstack/charts/scales/band";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { scalePoint } from "@tanstack/charts/scales/point";
import { tooltip } from "@tanstack/charts/tooltip";
import { useMemo } from "react";

import { CPH_CHART_PALETTES, type CphChartPaletteId } from "../src/chart/palette";

const meta: Meta = {
  title: "Components/Charts/ChartPaletteReview",
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj;

interface ReviewSeries {
  key: string;
  label: string;
  values: readonly number[];
}

interface MonthlyValue {
  month: string;
  value: number;
}

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const monthAt = (index: number): string => {
  const month = MONTHS[index];
  if (month === undefined) {
    throw new Error(`Month index out of range: ${index}`);
  }
  return month;
};

const seriesColor = (colors: readonly [string, string, string, string], index: number): string => {
  const color = colors[index];
  if (color === undefined) {
    throw new Error(`Series color missing at index: ${index}`);
  }
  return color;
};

const REVIEW_SERIES: readonly ReviewSeries[] = [
  { key: "sources", label: "Sources", values: [12, 18, 15, 22, 19, 27, 24, 31, 29, 36, 33, 41] },
  { key: "concepts", label: "Concepts", values: [8, 11, 13, 10, 14, 12, 16, 15, 18, 17, 21, 20] },
  {
    key: "relationships",
    label: "Relationships",
    values: [6, 9, 8, 11, 10, 13, 12, 15, 14, 17, 16, 19],
  },
  { key: "events", label: "Events", values: [4, 6, 9, 8, 11, 10, 14, 13, 16, 15, 18, 17] },
];

const PALETTE_IDS = ["a"] as const;

/** Neutral slice colour for the donut's fifth "Other" slice. */
const NEUTRAL_SLICE_COLOR = "#67635c";

const STATUS_SWATCHES = [
  { label: "Sage (positive)", color: "#546e5e" },
  { label: "Orange (warning)", color: "#d85b2a" },
  { label: "Error", color: "#b42318" },
];

function useLineChart(colors: readonly [string, string, string, string]) {
  return useMemo(() => {
    const marks = REVIEW_SERIES.map((series, index) => {
      const data: MonthlyValue[] = series.values.map((value, i) => ({ month: monthAt(i), value }));
      return lineY(data, {
        id: `line-${series.key}`,
        x: "month",
        y: "value",
        points: true,
        stroke: seriesColor(colors, index),
      });
    });

    return defineChart({
      marks,
      scales: {
        x: { scale: () => scalePoint<string>().padding(0.2), axis: { label: "Month" } },
        y: { scale: scaleLinear, nice: true, grid: true, axis: { label: "Value" } },
      },
      tooltip,
    });
  }, [colors]);
}

function useBarChart(colors: readonly [string, string, string, string]) {
  return useMemo(() => {
    const rows = REVIEW_SERIES.flatMap((series) =>
      series.values.map((value, i) => ({ month: monthAt(i), series: series.key, value })),
    );

    return defineChart({
      marks: [barY(rows, { x: "month", y: "value", color: "series" })],
      scales: {
        x: {
          scale: () => scaleBand<string>().domain(MONTHS).padding(0.16),
          axis: { label: "Month" },
        },
        y: { scale: scaleLinear, nice: true, grid: true, axis: { label: "Value" } },
      },
      color: { domain: REVIEW_SERIES.map((series) => series.key), range: colors },
    });
  }, [colors]);
}

function useDonutChart(colors: readonly [string, string, string, string]) {
  return useMemo(() => {
    const slices = pie(
      REVIEW_SERIES.map((series) => ({
        key: series.key,
        value: series.values[series.values.length - 1] ?? 0,
      })),
      { value: "value" },
    );
    const arc = radialArc(slices, {
      innerRadius: ({ radius }) => radius * 0.58,
      cornerRadius: 4,
      color: "key",
      key: "key",
    });

    return defineChart({
      marks: [
        polar({
          inset: 8,
          radiusRatio: 0.82,
          marks: [arc],
          scales: { angle: null, radius: null },
        }),
      ],
      scales: { x: null, y: null },
      color: {
        domain: [...REVIEW_SERIES.map((series) => series.key), "other"],
        range: [...colors, NEUTRAL_SLICE_COLOR],
      },
    });
  }, [colors]);
}

function LineBlock({ palette }: { palette: CphChartPaletteId }) {
  const lineChart = useLineChart(CPH_CHART_PALETTES[palette].series);

  return (
    <figure style={{ margin: 0 }}>
      <Chart definition={lineChart} height={220} ariaLabel="Monthly series comparison" />
    </figure>
  );
}

function BarBlock({ palette }: { palette: CphChartPaletteId }) {
  const barChart = useBarChart(CPH_CHART_PALETTES[palette].series);

  return (
    <figure style={{ margin: 0 }}>
      <Chart definition={barChart} height={220} ariaLabel="Grouped monthly values by series" />
    </figure>
  );
}

function DonutBlock({ palette }: { palette: CphChartPaletteId }) {
  const donutChart = useDonutChart(CPH_CHART_PALETTES[palette].series);

  return (
    <figure style={{ margin: 0 }}>
      <Chart definition={donutChart} height={220} ariaLabel="Share of monthly values" />
    </figure>
  );
}

function Swatches({ palette }: { palette: CphChartPaletteId }) {
  const colors = CPH_CHART_PALETTES[palette].series;

  return (
    <div>
      <h4>Series swatches</h4>
      <ul
        style={{
          display: "flex",
          gap: "var(--cph-space-4)",
          listStyle: "none",
          padding: 0,
          margin: 0,
        }}
      >
        {colors.map((color, i) => (
          <li
            key={`${palette}-${i}`}
            style={{ display: "flex", alignItems: "center", gap: "var(--cph-space-2)" }}
          >
            <span
              aria-hidden="true"
              style={{
                width: "0.65rem",
                height: "0.65rem",
                borderRadius: "var(--cph-radius-sm)",
                background: color,
                boxShadow: "inset 0 0 0 1px var(--cph-line-dark)",
              }}
            />
            <span>
              series {i + 1}: {color}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function StatusSwatches({ palette }: { palette: CphChartPaletteId }) {
  const colors = CPH_CHART_PALETTES[palette].series;

  return (
    <div>
      <h4>Status colour distinction</h4>
      <ul
        style={{
          display: "flex",
          gap: "var(--cph-space-4)",
          listStyle: "none",
          padding: 0,
          margin: 0,
        }}
      >
        {STATUS_SWATCHES.map((status) => (
          <li key={status.label}>
            <span
              aria-hidden="true"
              style={{
                display: "inline-block",
                width: "0.65rem",
                height: "0.65rem",
                background: status.color,
                borderRadius: "var(--cph-radius-sm)",
              }}
            />
            {status.label}
          </li>
        ))}
      </ul>
      {colors.map((color, i) => (
        <p key={`${palette}-${i}`}>
          Series {i + 1} ({color}) vs. status swatches above?
        </p>
      ))}
    </div>
  );
}

function PaletteBlock({ palette, theme }: { palette: CphChartPaletteId; theme: string }) {
  const paletteMeta = CPH_CHART_PALETTES[palette];

  return (
    <section aria-label={`${paletteMeta.name} palette preview — ${theme}`}>
      <h3>{paletteMeta.name}</h3>
      <LineBlock palette={palette} />
      <BarBlock palette={palette} />
      <DonutBlock palette={palette} />
      <Swatches palette={palette} />
      <StatusSwatches palette={palette} />
    </section>
  );
}

export const Default: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--cph-space-8)" }}>
      <section>
        <h2>Theme: Light</h2>
        {PALETTE_IDS.map((palette) => (
          <div key={palette} style={{ marginBottom: "var(--cph-space-8)" }}>
            <CphProvider>
              <PaletteBlock palette={palette} theme="Light" />
            </CphProvider>
          </div>
        ))}
      </section>
      <section>
        <h2>Theme: Dark</h2>
        {PALETTE_IDS.map((palette) => (
          <div key={palette} style={{ marginBottom: "var(--cph-space-8)" }}>
            <CphProvider defaultTheme="dark">
              <PaletteBlock palette={palette} theme="Dark" />
            </CphProvider>
          </div>
        ))}
      </section>
    </div>
  ),
};
