import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CphCheckbox } from "./CphCheckbox";
import { CphCheckboxGroup } from "./CphCheckboxGroup";

describe("CphCheckboxGroup", () => {
  it("renders an accessible group with legend and checkbox children", () => {
    render(
      <CphCheckboxGroup legend="Indexing options">
        <CphCheckbox label="Resolve citations automatically" name="citations" />
        <CphCheckbox label="Search external archives" name="archives" />
      </CphCheckboxGroup>,
    );

    const group = screen.getByRole("group", { name: "Indexing options" });
    expect(group).toBeVisible();
    expect(screen.getByRole("checkbox", { name: "Resolve citations automatically" })).toBeVisible();
    expect(screen.getByRole("checkbox", { name: "Search external archives" })).toBeVisible();
  });

  it("associates optional help and error with the group and announces the error", () => {
    render(
      <CphCheckboxGroup
        legend="Indexing options"
        help="Choose what to include in discovery."
        errorMessage="Select at least one option."
      >
        <CphCheckbox label="Search external archives" name="archives" />
      </CphCheckboxGroup>,
    );

    const group = screen.getByRole("group", { name: "Indexing options" });
    expect(group).toHaveAccessibleDescription(
      "Choose what to include in discovery. Select at least one option.",
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Select at least one option.");
  });

  it("merges a custom className", () => {
    const { container } = render(
      <CphCheckboxGroup legend="Indexing options" className="mt-4">
        <CphCheckbox label="Search external archives" name="archives" />
      </CphCheckboxGroup>,
    );
    expect(container.firstElementChild?.classList.contains("cph-choice-group")).toBe(true);
    expect(container.firstElementChild?.classList.contains("mt-4")).toBe(true);
  });
});
