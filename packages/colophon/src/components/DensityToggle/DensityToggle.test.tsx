import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { CphProvider } from "../../theme/CphProvider";
import { CphDensityToggle, CphThemeToggle } from "./DensityToggle";

describe("CphDensityToggle", () => {
  it("switches density via radiogroup", async () => {
    const user = userEvent.setup();
    render(
      <CphProvider>
        <CphDensityToggle />
      </CphProvider>,
    );
    expect(screen.getByRole("radiogroup", { name: "Display density" })).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "Dense density" }));
    expect(document.querySelector(".cph-root")).toHaveAttribute("data-density", "dense");
  });
});

describe("CphThemeToggle", () => {
  it("toggles to dark mode", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <CphProvider>
        <CphThemeToggle />
      </CphProvider>,
    );
    const button = screen.getByRole("button", { name: "Switch to dark mode" });
    expect(container.querySelector(".lucide-moon")).not.toBeNull();
    await user.click(button);
    expect(document.querySelector(".cph-root")).toHaveAttribute("data-theme", "dark");
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(container.querySelector(".lucide-sun")).not.toBeNull();
  });

  it("toggles to light mode from dark", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <CphProvider defaultTheme="dark">
        <CphThemeToggle />
      </CphProvider>,
    );
    const button = screen.getByRole("button", { name: "Switch to light mode" });
    expect(container.querySelector(".lucide-sun")).not.toBeNull();
    await user.click(button);
    expect(document.querySelector(".cph-root")).toHaveAttribute("data-theme", "light");
    expect(container.querySelector(".lucide-moon")).not.toBeNull();
  });
});
