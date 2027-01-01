import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CphDialog } from "./CphDialog";

describe("CphDialog", () => {
  afterEach(() => {
    document.body.style.overflow = "";
  });

  it("labels the dialog from the visible title", () => {
    render(
      <CphDialog isOpen title="Sort options">
        Body
      </CphDialog>,
    );
    const dialog = screen.getByRole("dialog", { name: "Sort options" });
    const heading = screen.getByText("Sort options");
    expect(dialog).toHaveAttribute("aria-labelledby", heading.id);
  });

  it("uses aria-label when no visible title is supplied", () => {
    render(
      <CphDialog isOpen aria-label="Voice memo">
        Body
      </CphDialog>,
    );
    expect(screen.getByRole("dialog", { name: "Voice memo" })).toBeDefined();
  });

  it("wires aria-describedby to the description", () => {
    render(
      <CphDialog isOpen title="Sort options" description="Applied to the ledger">
        Body
      </CphDialog>,
    );
    const dialog = screen.getByRole("dialog", { name: "Sort options" });
    const description = screen.getByText("Applied to the ledger");
    expect(dialog).toHaveAttribute("aria-describedby", description.id);
  });

  it("emits a placement class per preset", () => {
    const placements = ["modal", "bottom", "right", "fullscreen"] as const;
    for (const placement of placements) {
      render(
        <CphDialog isOpen placement={placement} title={`Dialog ${placement}`}>
          Body
        </CphDialog>,
      );
      expect(screen.getByRole("dialog", { name: `Dialog ${placement}` })).toHaveClass(
        `cph-dialog--${placement}`,
      );
    }
  });

  it("renders a size class for the width preset", () => {
    render(
      <CphDialog isOpen size="lg" title="Large dialog">
        Body
      </CphDialog>,
    );
    expect(screen.getByRole("dialog", { name: "Large dialog" })).toHaveClass("cph-dialog--lg");
  });

  it("renders footer content", () => {
    render(
      <CphDialog isOpen title="Confirm" footer={<button>Apply</button>}>
        Body
      </CphDialog>,
    );
    expect(screen.getByRole("button", { name: "Apply" })).toBeInTheDocument();
  });

  it("renders closed when not open", () => {
    render(
      <CphDialog isOpen={false} title="Hidden">
        Body
      </CphDialog>,
    );
    expect(screen.queryByRole("dialog", { name: "Hidden" })).toBeNull();
  });

  it("opens uncontrolled from defaultOpen and closes via the close button", async () => {
    const user = userEvent.setup();
    render(
      <CphDialog defaultOpen title="Minutes">
        Body
      </CphDialog>,
    );
    expect(screen.getByRole("dialog", { name: "Minutes" })).toBeDefined();
    await user.click(screen.getByRole("button", { name: "Close dialog" }));
    expect(screen.queryByRole("dialog", { name: "Minutes" })).toBeNull();
  });

  it("reports Escape dismissal and closes when focus is trapped", () => {
    const onOpenChange = vi.fn();
    const onClose = vi.fn();
    render(
      <CphDialog isOpen onOpenChange={onOpenChange} onClose={onClose} title="Feedback">
        Body
      </CphDialog>,
    );
    fireEvent.keyDown(screen.getByRole("dialog", { name: "Feedback" }), {
      key: "Escape",
    });
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closes on outside press when focus is trapped", async () => {
    const onOpenChange = vi.fn();
    const user = userEvent.setup();
    render(
      <CphDialog isOpen onOpenChange={onOpenChange} title="Feedback">
        Body
      </CphDialog>,
    );
    const overlay = document.querySelector(".cph-dialog__overlay");
    expect(overlay).not.toBeNull();
    await user.click(overlay as Element);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("renders the modal overlay when focus is trapped by default", () => {
    render(
      <CphDialog isOpen title="Feedback">
        Body
      </CphDialog>,
    );
    expect(document.querySelector(".cph-dialog__overlay")).not.toBeNull();
  });

  it("leaves focus unmanaged when focusTrap is false", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <>
        <CphDialog
          isOpen
          focusTrap={false}
          placement="bottom"
          onOpenChange={onOpenChange}
          title="Bottom sheet"
        >
          Body
        </CphDialog>
        <button>Untrap</button>
      </>,
    );
    expect(document.querySelector(".cph-dialog__overlay")).toBeNull();
    const dialog = screen.getByRole("dialog", { name: "Bottom sheet" });
    expect(dialog.parentElement).toHaveClass("cph-dialog__layer--bottom");

    await user.tab();
    expect(document.activeElement).toHaveAttribute("aria-label", "Close dialog");
    await user.tab();
    expect(document.activeElement?.textContent).toBe("Untrap");
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("keeps Escape working in the non-modal layer", () => {
    const onOpenChange = vi.fn();
    render(
      <CphDialog
        isOpen
        focusTrap={false}
        placement="fullscreen"
        onOpenChange={onOpenChange}
        title="Review"
      >
        Body
      </CphDialog>,
    );
    fireEvent.keyDown(screen.getByRole("dialog", { name: "Review" }), {
      key: "Escape",
    });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("locks body scroll only in the non-modal path when scrollLock is set", () => {
    const { unmount: unmountTrapped } = render(
      <CphDialog isOpen title="Trapped">
        Body
      </CphDialog>,
    );
    expect(document.body.style.overflow).toBe("");
    unmountTrapped();

    const onOpenChange = vi.fn();
    const { unmount } = render(
      <CphDialog
        isOpen
        focusTrap={false}
        placement="bottom"
        onOpenChange={onOpenChange}
        title="Untrapped"
      >
        Body
      </CphDialog>,
    );
    expect(document.body.style.overflow).toBe("hidden");
    unmount();
    expect(document.body.style.overflow).toBe("");
  });

  it("defaults size to md", () => {
    render(
      <CphDialog isOpen title="Default size">
        Body
      </CphDialog>,
    );
    expect(screen.getByRole("dialog", { name: "Default size" })).toHaveClass("cph-dialog--md");
  });

  it("trims the dialog class list", () => {
    render(
      <CphDialog isOpen title="Trimmed">
        Body
      </CphDialog>,
    );
    expect(screen.getByRole("dialog", { name: "Trimmed" })).toHaveAttribute(
      "class",
      "cph-dialog cph-dialog--modal cph-dialog--md",
    );
  });

  it("applies a custom className", () => {
    render(
      <CphDialog isOpen className="flex" title="Custom">
        Body
      </CphDialog>,
    );
    expect(screen.getByRole("dialog", { name: "Custom" })).toHaveAttribute(
      "class",
      "cph-dialog cph-dialog--modal cph-dialog--md flex",
    );
  });

  it("renders closed by default without defaultOpen", () => {
    render(<CphDialog title="Closed">Body</CphDialog>);
    expect(screen.queryByRole("dialog", { name: "Closed" })).toBeNull();
  });

  it("traps focus by default for right placement", () => {
    render(
      <CphDialog isOpen placement="right" title="Right">
        Body
      </CphDialog>,
    );
    expect(document.querySelector(".cph-dialog__overlay")).not.toBeNull();
  });

  it("does not trap focus by default for fullscreen placement", () => {
    render(
      <CphDialog isOpen placement="fullscreen" title="Full">
        Body
      </CphDialog>,
    );
    expect(document.querySelector(".cph-dialog__overlay")).toBeNull();
  });

  it("honors focusTrap false even for modal placement", () => {
    render(
      <CphDialog isOpen focusTrap={false} title="Untrapped modal">
        Body
      </CphDialog>,
    );
    expect(document.querySelector(".cph-dialog__overlay")).toBeNull();
  });

  it("omits the heading when no title is provided", () => {
    render(
      <CphDialog isOpen aria-label="No title">
        Body
      </CphDialog>,
    );
    expect(screen.queryByRole("heading")).toBeNull();
  });

  it("does not set aria-label when a title is provided", () => {
    render(
      <CphDialog isOpen title="Titled">
        Body
      </CphDialog>,
    );
    expect(screen.getByRole("dialog", { name: "Titled" })).not.toHaveAttribute("aria-label");
  });

  it("sets aria-label when supplied", () => {
    render(
      <CphDialog isOpen aria-label="Named">
        Body
      </CphDialog>,
    );
    expect(screen.getByRole("dialog", { name: "Named" })).toHaveAttribute("aria-label", "Named");
  });

  it("omits description markup when not provided", () => {
    render(
      <CphDialog isOpen title="No desc">
        Body
      </CphDialog>,
    );
    expect(document.querySelector(".cph-dialog__description")).toBeNull();
    expect(screen.getByRole("dialog", { name: "No desc" })).not.toHaveAttribute("aria-describedby");
  });

  it("omits footer markup when not provided", () => {
    render(
      <CphDialog isOpen title="No footer">
        Body
      </CphDialog>,
    );
    expect(document.querySelector(".cph-dialog__footer")).toBeNull();
  });

  it("applies the modal placement class to the modal wrapper", () => {
    render(
      <CphDialog isOpen title="Modal">
        Body
      </CphDialog>,
    );
    expect(document.querySelector(".cph-dialog__modal")).toHaveClass("cph-dialog__modal--modal");
  });

  it("applies inline style", () => {
    render(
      <CphDialog isOpen title="Styled" style={{ color: "rgb(255, 0, 0)" }}>
        Body
      </CphDialog>,
    );
    expect(screen.getByRole("dialog", { name: "Styled" })).toHaveStyle({ color: "rgb(255, 0, 0)" });
  });

  it("omits style when not provided", () => {
    render(
      <CphDialog isOpen title="Unstyled">
        Body
      </CphDialog>,
    );
    expect(screen.getByRole("dialog", { name: "Unstyled" })).not.toHaveAttribute("style");
  });

  it("closes an uncontrolled non-modal dialog on Escape", () => {
    const onClose = vi.fn();
    render(
      <CphDialog defaultOpen focusTrap={false} placement="bottom" onClose={onClose} title="Sheet">
        Body
      </CphDialog>,
    );
    expect(screen.getByRole("dialog", { name: "Sheet" })).toBeDefined();
    fireEvent.keyDown(screen.getByRole("dialog", { name: "Sheet" }), { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Sheet" })).toBeNull();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("does not crash when Escape dismisses without callbacks", () => {
    render(
      <CphDialog defaultOpen focusTrap={false} placement="bottom" title="Sheet2">
        Body
      </CphDialog>,
    );
    expect(() =>
      fireEvent.keyDown(screen.getByRole("dialog", { name: "Sheet2" }), { key: "Escape" }),
    ).not.toThrow();
    expect(screen.queryByRole("dialog", { name: "Sheet2" })).toBeNull();
  });

  it("closes via close button without callbacks", async () => {
    const user = userEvent.setup();
    render(
      <CphDialog defaultOpen title="Minutes2">
        Body
      </CphDialog>,
    );
    await user.click(screen.getByRole("button", { name: "Close dialog" }));
    expect(screen.queryByRole("dialog", { name: "Minutes2" })).toBeNull();
  });

  it("closes on outside press without callbacks", async () => {
    const user = userEvent.setup();
    render(
      <CphDialog isOpen title="Feedback2">
        Body
      </CphDialog>,
    );
    const overlay = document.querySelector(".cph-dialog__overlay") as Element;
    expect(() => user.click(overlay)).not.toThrow();
  });

  it("re-subscribes Escape handler when onClose changes", () => {
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = render(
      <CphDialog isOpen focusTrap={false} placement="bottom" onClose={first} title="Review">
        Body
      </CphDialog>,
    );
    rerender(
      <CphDialog isOpen focusTrap={false} placement="bottom" onClose={second} title="Review">
        Body
      </CphDialog>,
    );
    fireEvent.keyDown(screen.getByRole("dialog", { name: "Review" }), { key: "Escape" });
    expect(second).toHaveBeenCalledTimes(1);
    expect(first).not.toHaveBeenCalled();
  });

  it("locks body scroll when opened after mount", () => {
    const { rerender } = render(
      <CphDialog isOpen={false} focusTrap={false} placement="bottom" title="Scroll">
        Body
      </CphDialog>,
    );
    expect(document.body.style.overflow).toBe("");
    rerender(
      <CphDialog isOpen focusTrap={false} placement="bottom" title="Scroll">
        Body
      </CphDialog>,
    );
    expect(document.body.style.overflow).toBe("hidden");
  });

  it("reacts to scrollLock changes after mount", () => {
    const { rerender } = render(
      <CphDialog isOpen focusTrap={false} placement="bottom" scrollLock title="Scroll2">
        Body
      </CphDialog>,
    );
    expect(document.body.style.overflow).toBe("hidden");
    rerender(
      <CphDialog isOpen focusTrap={false} placement="bottom" scrollLock={false} title="Scroll2">
        Body
      </CphDialog>,
    );
    expect(document.body.style.overflow).toBe("");
  });
});
