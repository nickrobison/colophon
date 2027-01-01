import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CphSectionHeading } from "./CphSectionHeading";

describe("CphSectionHeading", () => {
  it("renders index, h2 title, description and meta", () => {
    render(
      <CphSectionHeading
        index="01 / Field anatomy"
        title="The field, composed"
        description="Labels remain visible."
        meta={<span>4 of 18</span>}
      />,
    );

    expect(screen.getByText("01 / Field anatomy")).toBeVisible();
    expect(screen.getByRole("heading", { level: 2, name: "The field, composed" })).toBeVisible();
    expect(screen.getByText("Labels remain visible.")).toBeVisible();
    expect(screen.getByText("4 of 18")).toBeVisible();
  });

  it("renders an h3 when level is 3 and omits optional slots", () => {
    const { container } = render(<CphSectionHeading level={3} title="Density, without noise." />);

    expect(
      screen.getByRole("heading", { level: 3, name: "Density, without noise." }),
    ).toBeVisible();
    expect(container.querySelector(".cph-section-heading__index")).toBeNull();
    expect(container.querySelector(".cph-section-heading__description")).toBeNull();
    expect(container.querySelector(".cph-section-heading__meta")).toBeNull();
  });

  it("merges a custom className", () => {
    const { container } = render(<CphSectionHeading title="Title" className="mt-4" />);
    expect(container.firstElementChild?.classList.contains("cph-section-heading")).toBe(true);
    expect(container.firstElementChild?.classList.contains("mt-4")).toBe(true);
  });

  it("keeps the base class only when no className is provided", () => {
    const { container } = render(<CphSectionHeading title="Title" />);
    expect(container.firstElementChild?.className).toBe("cph-section-heading");
  });
});
