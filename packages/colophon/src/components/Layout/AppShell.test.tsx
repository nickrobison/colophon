import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CphAppShell } from "./AppShell";
const sidebar = {
  brand: { mark: "K", name: "Kepler", subtitle: "Knowledge Systems" },
  sectionTitle: "Workspace",
  navItems: [
    { id: "overview", label: "Overview", icon: "grid" as const },
    { id: "sources", label: "Sources", icon: "list" as const },
  ],
  profile: { initials: "AM", name: "Ada Mercer", role: "Fellow" },
};
describe("CphAppShell", () => {
  it("renders sidebar, content and mobile nav", () => {
    render(
      <CphAppShell sidebar={sidebar} bottomNav={{ items: sidebar.navItems }}>
        <p>Body</p>
      </CphAppShell>,
    );
    expect(screen.getByText("Kepler")).toBeVisible();
    expect(screen.getByText("Body")).toBeVisible();
    expect(screen.getByRole("listbox", { name: "Primary navigation" })).toBeVisible();
    expect(document.querySelector(".cph-app-shell")).not.toHaveClass("cph-app-shell--no-sidebar");
  });

  it("overrides the accessible names of the sidebar and mobile nav", () => {
    render(
      <CphAppShell
        sidebar={sidebar}
        sidebarLabel="Workspace navigation"
        bottomNav={{ items: sidebar.navItems }}
        navLabel="Sections"
      >
        <p>Body</p>
      </CphAppShell>,
    );
    expect(screen.getByRole("complementary", { name: "Workspace navigation" })).toBeVisible();
    expect(screen.getByRole("listbox", { name: "Sections" })).toBeVisible();
  });

  it("adds no-sidebar modifier when sidebar is absent", () => {
    render(
      <CphAppShell>
        <p>Body</p>
      </CphAppShell>,
    );
    expect(document.querySelector(".cph-app-shell")).toHaveClass("cph-app-shell--no-sidebar");
  });

  it("renders top bar actions", () => {
    render(
      <CphAppShell sidebar={sidebar} topBarActions={<span>Actions</span>}>
        <p>Body</p>
      </CphAppShell>,
    );
    expect(screen.getByText("Actions")).toBeVisible();
  });

  it("forwards bottomNav selection state and changes to the mobile nav", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <CphAppShell
        sidebar={sidebar}
        bottomNav={{ items: sidebar.navItems, selectedId: "overview", onSelect }}
      >
        <p>Body</p>
      </CphAppShell>,
    );
    const nav = screen.getByRole("listbox", { name: "Primary navigation" });
    const selected = within(nav).getByRole("option", { name: /Overview/ });
    expect(selected).toHaveAttribute("aria-selected", "true");
    await user.click(within(nav).getByRole("option", { name: /Sources/ }));
    expect(onSelect).toHaveBeenCalledWith("sources");
  });

  it("applies topBarHeight override to the shell root", () => {
    render(
      <CphAppShell topBarHeight="4rem">
        <p>Body</p>
      </CphAppShell>,
    );
    const root = document.querySelector(".cph-app-shell") as HTMLElement;
    expect(root.style.getPropertyValue("--cph-topbar-h")).toBe("4rem");
  });

  it("applies full content max-width", () => {
    render(
      <CphAppShell contentMaxWidth="full">
        <p>Body</p>
      </CphAppShell>,
    );
    const content = document.querySelector(".cph-content") as HTMLElement;
    expect(content).toHaveClass("cph-content--full");
  });

  it("uses the default sidebar label", () => {
    render(
      <CphAppShell sidebar={sidebar}>
        <p>Body</p>
      </CphAppShell>,
    );
    expect(screen.getByRole("complementary", { name: "Sidebar" })).toBeVisible();
  });

  it("applies the default content max-width", () => {
    render(
      <CphAppShell>
        <p>Body</p>
      </CphAppShell>,
    );
    const content = document.querySelector(".cph-content") as HTMLElement;
    expect(content).toHaveClass("cph-content--default");
  });

  it("renders the mobile nav from sidebar navItems when bottomNav is omitted", () => {
    render(
      <CphAppShell sidebar={sidebar}>
        <p>Body</p>
      </CphAppShell>,
    );
    expect(screen.getByRole("listbox", { name: "Primary navigation" })).toBeVisible();
  });

  it("renders top bar leading content", () => {
    render(
      <CphAppShell topBarLeading={<span>Leading</span>}>
        <p>Body</p>
      </CphAppShell>,
    );
    expect(screen.getByText("Leading")).toBeVisible();
  });
});
