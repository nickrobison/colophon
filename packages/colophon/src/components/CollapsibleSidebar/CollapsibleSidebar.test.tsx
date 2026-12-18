import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CphCollapsibleSidebar } from "./CollapsibleSidebar";

describe("CphCollapsibleSidebar", () => {
  it("exposes a trigger with aria-expanded and toggles on click", async () => {
    const user = userEvent.setup();
    render(
      <CphCollapsibleSidebar header="Workspace">
        <div>content</div>
      </CphCollapsibleSidebar>,
    );
    const trigger = screen.getByRole("button", { name: /Workspace/ });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
  });

  it("supports controlled collapsed prop", async () => {
    const user = userEvent.setup();
    const onCollapsedChange = vi.fn();
    render(
      <CphCollapsibleSidebar
        header="Workspace"
        collapsed={false}
        onCollapsedChange={onCollapsedChange}
      >
        <div>content</div>
      </CphCollapsibleSidebar>,
    );
    const trigger = screen.getByRole("button", { name: /Workspace/ });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
  });

  it("supports controlled collapsed prop true", async () => {
    const user = userEvent.setup();
    const onCollapsedChange = vi.fn();
    render(
      <CphCollapsibleSidebar header="Workspace" collapsed onCollapsedChange={onCollapsedChange}>
        <div>content</div>
      </CphCollapsibleSidebar>,
    );
    const trigger = screen.getByRole("button", { name: /Workspace/ });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(onCollapsedChange).toHaveBeenCalledWith(false);
  });

  it("calls onCollapsedChange with the new collapsed state", async () => {
    const user = userEvent.setup();
    const onCollapsedChange = vi.fn();
    render(
      <CphCollapsibleSidebar header="Workspace" onCollapsedChange={onCollapsedChange}>
        <div>content</div>
      </CphCollapsibleSidebar>,
    );
    const trigger = screen.getByRole("button", { name: /Workspace/ });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    await user.click(trigger);
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
    await user.click(trigger);
    expect(onCollapsedChange).toHaveBeenCalledWith(false);
  });

  it("honors defaultCollapsed", async () => {
    const user = userEvent.setup();
    render(
      <CphCollapsibleSidebar header="Workspace" defaultCollapsed>
        <div>content</div>
      </CphCollapsibleSidebar>,
    );
    const trigger = screen.getByRole("button", { name: /Workspace/ });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
  });

  it("renders header, actions, and children", () => {
    render(
      <CphCollapsibleSidebar header="Workspace" actions={<span>3 items</span>}>
        <div>content</div>
      </CphCollapsibleSidebar>,
    );
    expect(screen.getByText("Workspace")).toBeInTheDocument();
    expect(screen.getByText("3 items")).toBeInTheDocument();
    expect(screen.getByText("content")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Workspace/ })).toBeInTheDocument();
  });

  it("hides panel content when collapsed and shows it when expanded", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <CphCollapsibleSidebar header="Workspace" defaultCollapsed>
        <div>content</div>
      </CphCollapsibleSidebar>,
    );
    expect(screen.getByText("Workspace")).toBeInTheDocument();
    const trigger = screen.getByRole("button", { name: /Workspace/ });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(container.firstElementChild).toHaveClass("cph-collapsible-sidebar--collapsed");
    const panel = container.querySelector(".cph-collapsible-sidebar__panel");
    expect(panel).not.toBeNull();
    expect(panel).toHaveAttribute("aria-hidden", "true");
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(panel).toHaveAttribute("aria-hidden", "false");
    expect(screen.getByText("content")).toBeInTheDocument();
  });

  it("wires the trigger to the panel via aria-controls and labels the panel from the trigger", () => {
    const { container } = render(
      <CphCollapsibleSidebar header="Workspace">
        <div>content</div>
      </CphCollapsibleSidebar>,
    );
    const trigger = screen.getByRole("button", { name: /Workspace/ });
    const panelId = trigger.getAttribute("aria-controls");
    expect(panelId).not.toBeNull();
    const panel = container.querySelector(".cph-collapsible-sidebar__panel");
    expect(panel).not.toBeNull();
    expect(panel?.getAttribute("aria-labelledby")).toBe(trigger.getAttribute("id"));
  });
});
