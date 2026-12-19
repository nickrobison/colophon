import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CphMetroProgress } from "./CphMetroProgress";

describe("CphMetroProgress", () => {
  it("renders stops and an accessible completed-stage summary", () => {
    const { container } = render(
      <CphMetroProgress label="Synthesis" stages={["done", "done", "done", "progress", "todo"]} />,
    );

    expect(screen.getByRole("img", { name: "Synthesis: 3 of 5 stages completed" })).toBeVisible();
    expect(container.querySelectorAll(".cph-metro-progress__stop")).toHaveLength(5);
    expect(container.querySelectorAll(".cph-metro-progress__track")).toHaveLength(4);
    expect(container.querySelector(".cph-metro-progress__stop--progress")).not.toBeNull();
    expect(container.querySelector(".cph-metro-progress__track--done")).not.toBeNull();
  });

  it("adds the animated modifier when requested", () => {
    const { container } = render(
      <CphMetroProgress animated label="Synthesis" stages={["done", "todo"]} />,
    );
    expect(container.querySelector(".cph-metro-progress--animated")).not.toBeNull();
  });

  it("handles zero stages and merges a custom className", () => {
    const { container } = render(<CphMetroProgress label="New" stages={[]} className="mt-4" />);
    expect(screen.getByRole("img", { name: "New: 0 of 0 stages completed" })).toBeVisible();
    expect(container.firstElementChild?.classList.contains("cph-metro-progress")).toBe(true);
    expect(container.firstElementChild?.classList.contains("mt-4")).toBe(true);
    expect(container.querySelectorAll(".cph-metro-progress__stop")).toHaveLength(0);
  });
});
