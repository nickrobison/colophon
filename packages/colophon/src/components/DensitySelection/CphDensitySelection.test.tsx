import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CphProvider } from "../../theme/CphProvider";
import { CphDensitySelection } from "./CphDensitySelection";

describe("CphDensitySelection", () => {
  it("renders a radiogroup labelled Density with the three presets", () => {
    render(
      <CphProvider>
        <CphDensitySelection />
      </CphProvider>,
    );
    expect(screen.getByRole("radiogroup", { name: "Density" })).toBeInTheDocument();

    expect(screen.getByRole("radio", { name: "Relaxed density" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Compact density" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Dense density" })).toBeInTheDocument();
  });

  it("renders a radiogroup labelled with a custom label", () => {
    render(
      <CphProvider>
        <CphDensitySelection label="Display density" />
      </CphProvider>,
    );
    expect(screen.getByRole("radiogroup", { name: "Display density" })).toBeInTheDocument();
  });

  it("marks Comfortable selected by default and switches via the group", async () => {
    const user = userEvent.setup();
    const onDensityChange = vi.fn();
    render(
      <CphProvider>
        <CphDensitySelection onDensityChange={onDensityChange} />
      </CphProvider>,
    );
    expect(screen.getByRole("radio", { name: "Relaxed density" })).toHaveAttribute(
      "aria-checked",
      "true",
    );

    await user.click(screen.getByRole("radio", { name: "Dense density" }));
    expect(onDensityChange).toHaveBeenCalledWith("dense");
    expect(document.querySelector(".cph-root")).toHaveAttribute("data-density", "dense");
    expect(screen.getByRole("radio", { name: "Dense density" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  it("lets a controlled density prop win and reports changes", async () => {
    const user = userEvent.setup();
    const onDensityChange = vi.fn();
    render(
      <CphProvider>
        <CphDensitySelection density="dense" onDensityChange={onDensityChange} />
      </CphProvider>,
    );
    expect(screen.getByRole("radio", { name: "Dense density" })).toHaveAttribute(
      "aria-checked",
      "true",
    );

    await user.click(screen.getByRole("radio", { name: "Compact density" }));
    expect(onDensityChange).toHaveBeenCalledWith("compact");
    // Controlled: the prop still wins over the (un-mirrored) context.
    expect(screen.getByRole("radio", { name: "Dense density" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    expect(screen.getByRole("radio", { name: "Compact density" })).toHaveAttribute(
      "aria-checked",
      "false",
    );
  });
});
