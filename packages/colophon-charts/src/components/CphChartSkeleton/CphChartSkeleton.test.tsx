import { readFileSync } from "node:fs";
import path from "node:path";

import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CphChartSkeleton, type CphSkeletonType } from "./CphChartSkeleton";

const SHAPES: readonly CphSkeletonType[] = ["bar", "combo", "donut", "heatmap", "line", "scatter"];

const componentsCss = readFileSync(path.join(import.meta.dirname, "../../components.css"), "utf8");

describe("CphChartSkeleton", () => {
  it("renders a pulsing marks element", () => {
    render(<CphChartSkeleton chartType="line" />);

    const marks = document.querySelector(".cph-chart-skeleton__marks");
    expect(marks).toHaveAttribute("data-shape", "line");
    expect(marks).toHaveAttribute("aria-hidden", "true");
  });

  it.each(SHAPES)("honours the %s shape", (shape) => {
    render(<CphChartSkeleton chartType={shape} />);
    expect(document.querySelector(".cph-chart-skeleton__marks")).toHaveAttribute(
      "data-shape",
      shape,
    );
  });

  it("uses the pulsing skeleton animation", () => {
    expect(componentsCss).toContain("@keyframes cph-chart-pulse");
    expect(componentsCss).toContain("animation: cph-chart-pulse var(--cph-motion-lg)");
  });

  it("drops the animation under prefers-reduced-motion", () => {
    expect(componentsCss).toContain("prefers-reduced-motion: reduce");
    expect(componentsCss).toMatch(/prefers-reduced-motion: reduce[\s\S]*animation: none/);
  });
});
