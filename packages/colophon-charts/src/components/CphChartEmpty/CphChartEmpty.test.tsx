import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CphChartSkeleton, type CphSkeletonShape } from "../CphChartSkeleton/CphChartSkeleton";
import { CphChartEmpty, type CphChartShape } from "./CphChartEmpty";

const SHAPES: readonly CphChartShape[] = ["bar", "donut", "heatmap", "line", "scatter"];
const SKELETON_SHAPES: readonly CphSkeletonShape[] = ["bar", "donut", "heatmap", "line", "scatter"];

describe("CphChartEmpty", () => {
  it("renders the label and an aria-hidden scaffold", () => {
    render(<CphChartEmpty label="No sources indexed yet" />);

    expect(screen.getByText("No sources indexed yet")).toBeInTheDocument();
    expect(document.querySelector(".cph-chart-empty__scaffold")).toHaveAttribute(
      "data-shape",
      "line",
    );
  });

  it.each(SHAPES)("renders the %s scaffold", (shape) => {
    render(<CphChartEmpty label="No data" chartShape={shape} />);
    expect(document.querySelector(".cph-chart-empty__scaffold")).toHaveAttribute(
      "data-shape",
      shape,
    );
  });
});

describe("CphChartSkeleton", () => {
  it("renders a pulsing marks element", () => {
    render(<CphChartSkeleton />);

    const marks = document.querySelector(".cph-chart-skeleton__marks");
    expect(marks).toHaveAttribute("data-shape", "line");
    expect(marks).toHaveAttribute("aria-hidden", "true");
  });

  it.each(SKELETON_SHAPES)("honours the %s shape", (shape) => {
    render(<CphChartSkeleton chartShape={shape} />);
    expect(document.querySelector(".cph-chart-skeleton__marks")).toHaveAttribute(
      "data-shape",
      shape,
    );
  });
});
