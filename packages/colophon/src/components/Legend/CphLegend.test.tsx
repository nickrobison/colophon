import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CphLegend } from "./CphLegend";

describe("CphLegend", () => {
  it("renders dot and stop items with accessible labels and decorative markers", () => {
    const { container } = render(
      <CphLegend
        ariaLabel="Progress legend"
        items={[
          { id: "primary", label: "Highlighted cluster", marker: "dot", tone: "primary" },
          { id: "adjacent", label: "Adjacent concept", marker: "dot" },
          { id: "done", label: "Done", marker: "stop", tone: "done" },
          { id: "progress", label: "In progress", marker: "stop", tone: "progress" },
          { id: "todo", label: "To do", marker: "stop", tone: "todo" },
          { id: "default", label: "Default marker" },
        ]}
      />,
    );

    expect(screen.getByRole("list", { name: "Progress legend" })).toBeVisible();
    expect(screen.getAllByRole("listitem")).toHaveLength(6);
    expect(screen.getByText("Highlighted cluster")).toBeVisible();
    expect(screen.getByText("In progress")).toBeVisible();
    expect(container.firstElementChild?.className).toBe("cph-legend");
    expect(container.firstElementChild).toHaveAttribute("aria-label", "Progress legend");
    const markers = container.querySelectorAll(".cph-legend__marker");
    expect(markers).toHaveLength(6);
    markers.forEach((marker) => expect(marker).toHaveAttribute("aria-hidden", "true"));
    expect(
      container.querySelector(".cph-legend__marker--dot.cph-legend__marker--primary"),
    ).not.toBeNull();
    expect(
      container.querySelector(".cph-legend__marker--stop.cph-legend__marker--progress"),
    ).not.toBeNull();
    expect(
      container.querySelectorAll(".cph-legend__marker--dot.cph-legend__marker--neutral"),
    ).toHaveLength(2);
  });

  it("supports line markers and custom className", () => {
    const { container } = render(
      <CphLegend
        items={[{ id: "trend", label: <em>Trend</em>, marker: "line" }]}
        className="mt-4"
      />,
    );
    expect(container.firstElementChild?.classList.contains("cph-legend")).toBe(true);
    expect(container.firstElementChild?.classList.contains("mt-4")).toBe(true);
    expect(container.querySelector(".cph-legend__marker--line")).not.toBeNull();
  });
});
