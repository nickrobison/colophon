import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CphMasthead } from "./CphMasthead";

const navItems = [
  { id: "dashboard", label: "Dashboard" },
  { id: "forms", label: "Forms" },
  { id: "tables", label: <span>Data tables</span> },
];

describe("CphMasthead", () => {
  it("renders brand, nav, active page and actions", () => {
    render(
      <CphMasthead
        brand={{ mark: "K", name: "Kepler", subtitle: "Knowledge Systems", href: "#dashboard" }}
        navItems={navItems}
        selectedId="tables"
        actions={<button type="button">Theme</button>}
      />,
    );

    expect(screen.getByRole("link", { name: /Kepler/ })).toHaveAttribute("href", "#dashboard");
    expect(screen.getByText("Knowledge Systems")).toBeVisible();
    expect(screen.getByRole("navigation", { name: "Primary navigation" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Data tables" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("button", { name: "Forms" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("button", { name: "Theme" })).toBeVisible();
  });

  it("calls onPress for brand button and onSelect for nav items", () => {
    const onBrandPress = vi.fn();
    const onSelect = vi.fn();
    render(
      <CphMasthead
        brand={{ mark: "K", name: "Kepler", onPress: onBrandPress }}
        navItems={navItems}
        navLabel="Design system sections"
        onSelect={onSelect}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Kepler/ }));
    fireEvent.click(screen.getByRole("button", { name: "Forms" }));

    expect(onBrandPress).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith("forms");
    expect(screen.getByRole("navigation", { name: "Design system sections" })).toBeVisible();
  });

  it("wires onPress for a link brand that also passes href", () => {
    const onPress = vi.fn();
    render(
      <CphMasthead
        brand={{ mark: "K", name: "Kepler", href: "#dashboard", onPress }}
        navItems={[]}
      />,
    );

    fireEvent.click(screen.getByRole("link", { name: /Kepler/ }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("merges a custom className", () => {
    const { container } = render(
      <CphMasthead brand={{ mark: "K", name: "Kepler" }} navItems={navItems} className="mt-4" />,
    );
    expect(container.firstElementChild?.classList.contains("cph-masthead")).toBe(true);
    expect(container.firstElementChild?.classList.contains("mt-4")).toBe(true);
  });
});
