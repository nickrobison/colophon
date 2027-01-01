import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { DisclosureGroup } from "react-aria-components";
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

  it("applies a provided className to the root", () => {
    const { container } = render(
      <CphCollapsibleSidebar header="Workspace" className="custom-class">
        <div>content</div>
      </CphCollapsibleSidebar>,
    );
    expect(container.firstElementChild).toHaveClass("custom-class");
    expect(container.firstElementChild?.className).toContain("custom-class");
  });

  it("uses an empty default className without trailing space", () => {
    const { container } = render(
      <CphCollapsibleSidebar header="Workspace">
        <div>content</div>
      </CphCollapsibleSidebar>,
    );
    expect(container.firstElementChild?.className).toBe("cph-collapsible-sidebar");
  });

  it("joins base and collapsed classes with a single space", () => {
    const { container } = render(
      <CphCollapsibleSidebar header="Workspace" defaultCollapsed>
        <div>content</div>
      </CphCollapsibleSidebar>,
    );
    expect(container.firstElementChild?.className).toBe(
      "cph-collapsible-sidebar cph-collapsible-sidebar--collapsed",
    );
  });

  it("does not include collapsed modifier or stray strings when expanded", () => {
    const { container } = render(
      <CphCollapsibleSidebar header="Workspace">
        <div>content</div>
      </CphCollapsibleSidebar>,
    );
    expect(container.firstElementChild?.className).not.toContain(
      "cph-collapsible-sidebar--collapsed",
    );
    expect(container.firstElementChild?.className).not.toContain("Stryker was here");
  });

  it("uses id to participate in a DisclosureGroup", () => {
    function Group() {
      const [expanded, setExpanded] = useState<Set<any>>(new Set(["a"]));
      return (
        <DisclosureGroup expandedKeys={expanded} onExpandedChange={setExpanded}>
          <CphCollapsibleSidebar id="a" header="A">
            <div>content A</div>
          </CphCollapsibleSidebar>
          <CphCollapsibleSidebar id="b" header="B">
            <div>content B</div>
          </CphCollapsibleSidebar>
        </DisclosureGroup>
      );
    }
    render(<Group />);
    const triggers = screen.getAllByRole("button");
    expect(triggers[0]).toHaveAttribute("aria-expanded", "true");
    expect(triggers[1]).toHaveAttribute("aria-expanded", "false");
  });

  it("does not render a header span when header is omitted", () => {
    const { container } = render(
      <CphCollapsibleSidebar>
        <div>content</div>
      </CphCollapsibleSidebar>,
    );
    expect(container.querySelector(".cph-collapsible-sidebar__header")).toBeNull();
  });

  it("does not render an actions span when actions is omitted", () => {
    const { container } = render(
      <CphCollapsibleSidebar header="Workspace">
        <div>content</div>
      </CphCollapsibleSidebar>,
    );
    expect(container.querySelector(".cph-collapsible-sidebar__actions")).toBeNull();
  });
});
