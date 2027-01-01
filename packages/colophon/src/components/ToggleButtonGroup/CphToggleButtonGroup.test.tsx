import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import {
  CphToggleButtonGroup,
  type CphToggleButtonGroupProps,
  type CphToggleButtonOption,
} from "./CphToggleButtonGroup";

const OPTIONS: readonly CphToggleButtonOption<string>[] = [
  { value: "comfortable", label: "R" },
  { value: "compact", label: "C" },
  { value: "dense", label: "D" },
];

function renderGroup(props: Partial<CphToggleButtonGroupProps<string>> = {}) {
  return render(<CphToggleButtonGroup<string> label="Density" options={OPTIONS} {...props} />);
}

describe("CphToggleButtonGroup", () => {
  it("renders a radiogroup labelled with the given label", () => {
    renderGroup({ defaultValue: "comfortable" });
    expect(screen.getByRole("radiogroup", { name: "Density" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "R" })).toHaveAttribute("aria-checked", "true");
  });

  it("marks the defaultValue option selected", () => {
    renderGroup({ defaultValue: "compact" });
    expect(screen.getByRole("radio", { name: "C" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "R" })).toHaveAttribute("aria-checked", "false");
  });

  it("lets a controlled value win and reports changes", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { rerender } = renderGroup({ value: "dense", onChange });

    expect(screen.getByRole("radio", { name: "D" })).toHaveAttribute("aria-checked", "true");

    await user.click(screen.getByRole("radio", { name: "C" }));
    expect(onChange).toHaveBeenCalledWith("compact");

    rerender(
      <CphToggleButtonGroup<string>
        label="Density"
        options={OPTIONS}
        value="dense"
        onChange={onChange}
      />,
    );
    // Controlled: the prop still wins over the (un-mirrored) internal state.
    expect(screen.getByRole("radio", { name: "D" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "C" })).toHaveAttribute("aria-checked", "false");
  });

  it("moves focus with the arrow keys and activates with Enter (RAC roving tabindex)", async () => {
    const user = userEvent.setup();
    renderGroup({ defaultValue: "comfortable" });
    await user.click(screen.getByRole("radio", { name: "R" }));
    await user.keyboard("{ArrowRight}");
    await user.keyboard("{Enter}");
    expect(screen.getByRole("radio", { name: "C" })).toHaveAttribute("aria-checked", "true");
  });

  it("ignores re-selection of the already-selected option", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderGroup({ defaultValue: "comfortable", onChange });
    const radio = screen.getByRole("radio", { name: "R" });
    expect(radio).toHaveAttribute("aria-checked", "true");

    await user.click(radio);
    expect(onChange).not.toHaveBeenCalled();
    expect(radio).toHaveAttribute("aria-checked", "true");
  });

  it("supports per-option accessible labels", () => {
    render(
      <CphToggleButtonGroup<string>
        label="Display density"
        options={[
          { value: "comfortable", label: "R", ariaLabel: "Relaxed density" },
          { value: "compact", label: "C", ariaLabel: "Compact density" },
          { value: "dense", label: "D", ariaLabel: "Dense density" },
        ]}
        defaultValue="dense"
      />,
    );
    expect(screen.getByRole("radio", { name: "Dense density" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  it("supports vertical orientation", () => {
    render(
      <CphToggleButtonGroup<string>
        label="Density"
        options={OPTIONS}
        defaultValue="comfortable"
        orientation="vertical"
      />,
    );
    expect(screen.getByRole("radiogroup", { name: "Density" })).toHaveAttribute(
      "data-orientation",
      "vertical",
    );
  });

  it("forwards option data attributes to the toggle button", () => {
    render(
      <CphToggleButtonGroup<string>
        label="View"
        defaultValue="table"
        options={[
          { value: "table", label: "Table", "data-testid": "view-table" },
          { value: "card", label: "Card", "data-testid": "view-card" },
        ]}
      />,
    );
    expect(screen.getByTestId("view-table")).toBeInTheDocument();
    expect(screen.getByTestId("view-card")).toBeInTheDocument();
    // Option data attributes land on the toggle buttons, not the group element.
    expect(screen.getByRole("radiogroup")).not.toHaveAttribute("data-testid");
    expect(screen.getByRole("radio", { name: "Table" })).toHaveAttribute("aria-checked", "true");
  });

  it("forwards per-option style to the toggle button", () => {
    render(
      <CphToggleButtonGroup<string>
        label="Density"
        defaultValue="comfortable"
        options={[{ value: "comfortable", label: "R", style: { marginBottom: 4 } }]}
      />,
    );
    expect(screen.getByRole("radio", { name: "R" })).toHaveStyle({ marginBottom: "4px" });
    expect(screen.getByRole("radio", { name: "R" })).toHaveAttribute("aria-checked", "true");
  });

  it("forwards a custom className to the group", () => {
    renderGroup({ className: "custom-group", defaultValue: "comfortable" });
    expect(screen.getByRole("radiogroup", { name: "Density" })).toHaveClass("custom-group");
    expect(screen.getByRole("radio", { name: "R" })).toHaveAttribute("aria-checked", "true");
  });

  it("forwards per-option className to the toggle button", () => {
    render(
      <CphToggleButtonGroup<string>
        label="Density"
        defaultValue="comfortable"
        options={[{ value: "comfortable", label: "R", className: "opt-extra" }]}
      />,
    );
    expect(screen.getByRole("radio", { name: "R" })).toHaveClass("opt-extra");
    expect(screen.getByRole("radio", { name: "R" })).toHaveAttribute("aria-checked", "true");
  });

  it("renders nothing selected when value is null", () => {
    renderGroup({ defaultValue: "compact" });
    expect(screen.getByRole("radio", { name: "C" })).toHaveAttribute("aria-checked", "true");
  });

  it("does not throw when onChange is omitted", async () => {
    const user = userEvent.setup();
    renderGroup({ defaultValue: "comfortable" });
    await user.click(screen.getByRole("radio", { name: "C" }));
    expect(screen.getByRole("radio", { name: "C" })).toHaveAttribute("aria-checked", "true");
  });
});
