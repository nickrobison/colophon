import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CphChartEmpty, type CphChartType } from "./CphChartEmpty";

const SHAPES: readonly CphChartType[] = ["bar", "combo", "donut", "heatmap", "line", "scatter"];

describe("CphChartEmpty", () => {
  it("renders the label and an aria-hidden scaffold", () => {
    render(<CphChartEmpty label="No sources indexed yet" chartType="line" />);

    expect(screen.getByText("No sources indexed yet")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "No sources indexed yet" })).toBeInTheDocument();
    expect(document.querySelector(".cph-chart-empty__scaffold")).toHaveAttribute(
      "data-shape",
      "line",
    );
  });

  it.each(SHAPES)("renders the %s scaffold", (shape) => {
    render(<CphChartEmpty label="No data" chartType={shape} />);
    expect(document.querySelector(".cph-chart-empty__scaffold")).toHaveAttribute(
      "data-shape",
      shape,
    );
  });
});
