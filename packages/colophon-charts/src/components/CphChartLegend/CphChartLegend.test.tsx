import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CphChartLegend, type CphLegendSeries } from "./CphChartLegend";

const series: readonly CphLegendSeries[] = [
  { key: "sources", label: "Sources", color: "#33526e" },
  { key: "concepts", label: "Concepts", color: "#3f7d7a", visible: false },
];

describe("CphChartLegend", () => {
  it("renders one toggle per series with on/off state mirroring visibility", () => {
    render(<CphChartLegend series={series} />);

    expect(screen.getByRole("button", { name: "Sources" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Concepts" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  it("reports the next visibility through onToggle", async () => {
    const onToggle = vi.fn();
    render(<CphChartLegend series={series} onToggle={onToggle} />);

    await userEvent.click(screen.getByRole("button", { name: "Sources" }));
    await userEvent.click(screen.getByRole("button", { name: "Concepts" }));

    expect(onToggle).toHaveBeenNthCalledWith(1, "sources", false);
    expect(onToggle).toHaveBeenNthCalledWith(2, "concepts", true);
  });

  it("adopts the toggle locally so state changes even without a handler", async () => {
    render(<CphChartLegend series={series} />);

    await userEvent.click(screen.getByRole("button", { name: "Sources" }));
    expect(screen.getByRole("button", { name: "Sources" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });
});
