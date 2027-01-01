import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CphMenu } from "./CphMenu";

const items = [
  { id: "edit", label: "Edit" },
  { id: "delete", label: "Delete", isDestructive: true },
  { id: "archive", label: "Archive", isDisabled: true },
];

describe("CphMenu", () => {
  it("mouse open, keyboard nav, Enter activates", async () => {
    const onAction = vi.fn();
    render(<CphMenu label="Row actions" items={items} onAction={onAction} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Row actions" }));
    await user.keyboard("{End}");
    await user.keyboard("{Enter}");
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onAction).toHaveBeenCalledWith("delete");
  });

  it("keyboard open, keyboard nav, Enter activates", async () => {
    const onAction = vi.fn();
    render(<CphMenu label="Row actions" items={items} onAction={onAction} />);
    const trigger = screen.getByRole("button", { name: "Row actions" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard("{End}");
    await userEvent.keyboard("{Enter}");
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onAction).toHaveBeenCalledWith("delete");
  });

  it("mouse open, mouse click on item activates", async () => {
    const onAction = vi.fn();
    render(<CphMenu label="Row actions" items={items} onAction={onAction} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Row actions" }));
    await user.click(screen.getByRole("menuitem", { name: "Delete" }));
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onAction).toHaveBeenCalledWith("delete");
  });

  it("disabled items are skipped by navigation", async () => {
    const onAction = vi.fn();
    render(<CphMenu label="Row actions" items={items} onAction={onAction} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Row actions" }));
    const archive = screen.getByRole("menuitem", { name: "Archive" });
    expect(archive).toHaveAttribute("data-disabled");
    await user.keyboard("{End}");
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Delete" }));
    await user.keyboard("{ArrowUp}");
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Edit" }));
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Delete" }));
    await user.click(archive);
    expect(onAction).not.toHaveBeenCalled();
  });

  it("destructive items are marked and typeahead jumps to them", async () => {
    const onAction = vi.fn();
    render(<CphMenu label="Row actions" items={items} onAction={onAction} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Row actions" }));
    expect(screen.getByRole("menuitem", { name: "Delete" })).toHaveClass(
      "cph-menu__item--destructive",
    );
    await user.keyboard("d");
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Delete" }));
    expect(onAction).not.toHaveBeenCalled();
  });

  it("renders a trigger button labelled from `label`", () => {
    render(<CphMenu label="Row actions" items={items} />);
    expect(screen.getByRole("button", { name: "Row actions" })).toBeDefined();
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("opens uncontrolled from defaultOpen", () => {
    render(<CphMenu label="Row actions" items={items} defaultOpen />);
    expect(screen.getByRole("menu")).toBeDefined();
  });

  it("stays closed when controlled open is false", () => {
    render(<CphMenu label="Row actions" items={items} isOpen={false} />);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("reports open state changes", async () => {
    const onOpenChange = vi.fn();
    render(<CphMenu label="Row actions" items={items} onOpenChange={onOpenChange} />);
    await userEvent.setup().click(screen.getByRole("button", { name: "Row actions" }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it("Escape closes the menu", async () => {
    const onOpenChange = vi.fn();
    render(<CphMenu label="Row actions" items={items} onOpenChange={onOpenChange} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Row actions" }));
    await user.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("uses trigger content when children are supplied", () => {
    render(
      <CphMenu label="Row actions" items={items}>
        <span aria-hidden>⋯</span>
      </CphMenu>,
    );
    expect(screen.getByRole("button", { name: "Row actions" })).toBeDefined();
  });

  it("uses the secondary variant for the trigger by default", () => {
    render(<CphMenu label="Row actions" items={items} />);
    expect(screen.getByRole("button", { name: "Row actions" })).toHaveClass("cph-btn--secondary");
  });

  it("defaults the popover placement to bottom", () => {
    render(<CphMenu label="Row actions" items={items} defaultOpen />);
    expect(document.querySelector(".cph-menu__popover")).toHaveAttribute(
      "data-placement",
      "bottom",
    );
  });

  it("opens when controlled open is true", () => {
    render(<CphMenu label="Row actions" items={items} isOpen={true} />);
    expect(screen.getByRole("menu")).toBeDefined();
  });

  it("applies className to the trigger button", () => {
    render(<CphMenu label="Row actions" items={items} className="my-menu" />);
    expect(screen.getByRole("button", { name: "Row actions" })).toHaveClass("my-menu");
  });

  it("renders children in the trigger when supplied", () => {
    render(
      <CphMenu label="Row actions" items={items}>
        <span data-testid="trigger-child">⋯</span>
      </CphMenu>,
    );
    expect(screen.getByTestId("trigger-child")).toBeDefined();
  });

  it("renders the label text in the trigger when no children are supplied", () => {
    render(<CphMenu label="Row actions" items={items} />);
    expect(screen.getByRole("button", { name: "Row actions" })).toHaveTextContent("Row actions");
  });

  it("does not throw when an item is activated without an onAction handler", async () => {
    const user = userEvent.setup();
    render(<CphMenu label="Row actions" items={items} />);
    await user.click(screen.getByRole("button", { name: "Row actions" }));
    await expect(user.click(screen.getByRole("menuitem", { name: "Edit" }))).resolves.not.toThrow();
  });

  it("keeps the base item class on non-destructive items", async () => {
    const user = userEvent.setup();
    render(<CphMenu label="Row actions" items={items} />);
    await user.click(screen.getByRole("button", { name: "Row actions" }));
    expect(screen.getByRole("menuitem", { name: "Edit" })).toHaveClass("cph-menu__item");
  });

  it("renders an icon only when the item has one", async () => {
    const iconItems = [
      { id: "edit", label: "Edit", icon: "search" },
      { id: "delete", label: "Delete" },
    ] as any;
    const user = userEvent.setup();
    render(<CphMenu label="Row actions" items={iconItems} />);
    await user.click(screen.getByRole("button", { name: "Row actions" }));
    expect(
      screen.getByRole("menuitem", { name: "Edit" }).querySelector(".cph-icon"),
    ).not.toBeNull();
    expect(screen.getByRole("menuitem", { name: "Delete" }).querySelector(".cph-icon")).toBeNull();
  });
});
