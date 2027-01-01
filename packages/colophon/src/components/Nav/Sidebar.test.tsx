import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CphSidebar } from "./Sidebar";
const base = {
  brand: { mark: "K", name: "Kepler", subtitle: "Knowledge Systems" },
  sectionTitle: "Workspace",
  navItems: [
    { id: "overview", label: "Overview", icon: "grid" as const },
    { id: "explore", label: "Explore", icon: "compass" as const },
  ],
  note: { index: "Nº 04", quote: "Knowledge is a network.", caption: "Current research principle" },
  profile: { initials: "AM", name: "Dr. Ada Mercer", role: "Research Fellow" },
};
describe("CphSidebar", () => {
  it("renders brand, nav, note and profile", () => {
    render(<CphSidebar {...base} />);
    expect(screen.getByText("Kepler")).toBeVisible();
    expect(screen.getByText("Knowledge Systems")).toBeVisible();
    expect(screen.getByText("Knowledge is a network.")).toBeVisible();
    expect(screen.getByText("Dr. Ada Mercer")).toBeVisible();
  });
  it("overrides the account options button label", () => {
    render(<CphSidebar {...base} accountButtonLabel="Account settings" />);
    expect(screen.getByRole("button", { name: "Account settings" })).toBeVisible();
  });
  it("uses the default account options button label", () => {
    render(<CphSidebar {...base} />);
    expect(screen.getByRole("button", { name: "Account options" })).toBeVisible();
  });
  it("renders the note caption when provided", () => {
    render(<CphSidebar {...base} />);
    expect(screen.getByText("Current research principle")).toBeVisible();
  });
  it("renders without a note", () => {
    const { note: _note, ...rest } = base;
    render(<CphSidebar {...rest} />);
    expect(screen.queryByText("Knowledge is a network.")).toBeNull();
    expect(screen.getByText("Kepler")).toBeVisible();
  });
  it("renders a note without a caption", () => {
    render(<CphSidebar {...base} note={{ index: "Nº 04", quote: "Knowledge is a network." }} />);
    expect(screen.getByText("Knowledge is a network.")).toBeVisible();
    expect(screen.queryByText("Current research principle")).toBeNull();
  });
  it("marks the default selected nav item", () => {
    render(<CphSidebar {...base} defaultSelectedId="overview" />);
    expect(screen.getByRole("option", { name: /Overview/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });
  it("updates selection on click", async () => {
    const user = userEvent.setup();
    render(<CphSidebar {...base} defaultSelectedId="overview" />);
    await user.click(screen.getByRole("option", { name: /Explore/ }));
    expect(screen.getByRole("option", { name: /Explore/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });
  it("calls onSelect when provided", async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    render(<CphSidebar {...base} onSelect={onSelect} />);
    await user.click(screen.getByRole("option", { name: /Explore/ }));
    expect(onSelect).toHaveBeenCalledWith("explore");
  });
  it("does not throw when clicking without onSelect", async () => {
    const user = userEvent.setup();
    render(<CphSidebar {...base} />);
    await user.click(screen.getByRole("option", { name: /Explore/ }));
    expect(screen.getByRole("option", { name: /Explore/ })).toBeVisible();
  });
  it("selects a nav item", async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    render(<CphSidebar {...base} onSelect={onSelect} />);
    await user.click(screen.getByRole("option", { name: /Explore/ }));
    expect(onSelect).toHaveBeenCalledWith("explore");
  });
});
