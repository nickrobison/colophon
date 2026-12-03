import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CphChartFrame } from "./CphChartFrame";

describe("CphChartFrame", () => {
  it("renders eyebrow, title, description, and children", () => {
    render(
      <CphChartFrame
        index="A / Time series"
        title="Sources indexed"
        description="Change over the selected period."
      >
        <p>plot</p>
      </CphChartFrame>,
    );

    expect(screen.getByText("A / Time series")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Sources indexed" })).toBeInTheDocument();
    expect(screen.getByText("Change over the selected period.")).toBeInTheDocument();
    expect(screen.getByText("plot")).toBeInTheDocument();
  });

  it("renders no eyebrow paragraph without an index", () => {
    render(<CphChartFrame title="Title only" />);
    expect(screen.queryByText("A / Time series")).toBeNull();
  });

  it("renders header actions in the header", () => {
    render(<CphChartFrame title="Title" headerActions={<span data-testid="action">a</span>} />);
    expect(screen.getByTestId("action")).toBeInTheDocument();
  });
});
