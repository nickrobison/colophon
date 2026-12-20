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

  it("keeps checkbox accessible names to the label only", () => {
    render(
      <CphCheckboxGroup legend="Indexing options" help="Choose what to include in discovery.">
        <CphCheckbox
          label="Resolve citations automatically"
          name="citations"
          description="Suggest matching records while sources are added."
        />
      </CphCheckboxGroup>,
    );

    const checkbox = screen.getByRole("checkbox", {
      name: "Resolve citations automatically",
    });
    expect(checkbox).toHaveAccessibleName("Resolve citations automatically");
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

  it("announces the group help as the group's description", () => {
    render(
      <CphCheckboxGroup legend="Indexing options" help="Choose what to include in discovery.">
        <CphCheckbox label="Search external archives" name="archives" />
      </CphCheckboxGroup>,
    );

    const group = screen.getByRole("group", { name: "Indexing options" });
    expect(group).toHaveAccessibleDescription("Choose what to include in discovery.");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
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

  it("propagates isDisabled to the checkbox children", () => {
    render(
      <CphCheckboxGroup legend="Indexing options" isDisabled>
        <CphCheckbox label="Resolve citations automatically" name="citations" />
        <CphCheckbox label="Search external archives" name="archives" />
      </CphCheckboxGroup>,
    );

    const citations = screen.getByRole("checkbox", {
      name: "Resolve citations automatically",
    });
    const archives = screen.getByRole("checkbox", {
      name: "Search external archives",
    });
    expect(citations).toBeDisabled();
    expect(archives).toBeDisabled();
  });

  it("propagates isReadOnly to the checkbox children", () => {
    render(
      <CphCheckboxGroup legend="Indexing options" isReadOnly>
        <CphCheckbox label="Resolve citations automatically" name="citations" />
      </CphCheckboxGroup>,
    );

    const checkbox = screen.getByRole("checkbox", {
      name: "Resolve citations automatically",
    });
    expect(checkbox).toHaveAttribute("aria-readonly", "true");
    expect(checkbox).not.toBeDisabled();
  });

  it("implies invalid when errorMessage is supplied", () => {
    render(
      <CphCheckboxGroup legend="Indexing options" errorMessage="Select at least one option.">
        <CphCheckbox label="Search external archives" name="archives" />
      </CphCheckboxGroup>,
    );

    const checkbox = screen.getByRole("checkbox", {
      name: "Search external archives",
    });
    expect(checkbox).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("Select at least one option.");
  });

  it("shows a fallback alert when invalid without a message", () => {
    render(
      <CphCheckboxGroup legend="Indexing options" isInvalid>
        <CphCheckbox label="Search external archives" name="archives" />
      </CphCheckboxGroup>,
    );

    const checkbox = screen.getByRole("checkbox", {
      name: "Search external archives",
    });
    expect(checkbox).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("Choose an option.");
  });

  it("overrides the invalid fallback label", () => {
    render(
      <CphCheckboxGroup
        legend="Indexing options"
        isInvalid
        errorFallbackLabel="Select at least one indexing option."
      >
        <CphCheckbox label="Search external archives" name="archives" />
      </CphCheckboxGroup>,
    );

    expect(screen.getByRole("alert")).toHaveTextContent("Select at least one indexing option.");
  });
});
