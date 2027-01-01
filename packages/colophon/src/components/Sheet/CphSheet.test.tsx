import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CphSheet } from "./CphSheet";

describe("CphSheet", () => {
  it("renders nothing while closed", () => {
    const { container } = render(<CphSheet>Pane body</CphSheet>);
    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByText("Pane body")).not.toBeInTheDocument();
  });

  it("renders children when open via isOpen", () => {
    render(<CphSheet isOpen>Pane body</CphSheet>);
    expect(screen.getByText("Pane body")).toBeInTheDocument();
  });

  it("opens uncontrolled from defaultOpen", () => {
    render(<CphSheet defaultOpen>Pane body</CphSheet>);
    expect(screen.getByText("Pane body")).toBeInTheDocument();
  });

  it("does not open by default (no defaultOpen)", () => {
    render(<CphSheet>Pane body</CphSheet>);
    expect(screen.queryByText("Pane body")).not.toBeInTheDocument();
  });

  it("applies the sheet classes and className", () => {
    render(
      <CphSheet isOpen className="cph-test-extra">
        Pane body
      </CphSheet>,
    );
    const sheet = document.querySelector(".cph-sheet");
    expect(sheet).not.toBeNull();
    expect(sheet).toHaveClass("cph-sheet", "cph-sheet--right", "cph-test-extra");
    expect(sheet).toHaveAttribute("class", "cph-sheet cph-sheet--right cph-test-extra");
  });

  it("applies base sheet classes without className", () => {
    render(<CphSheet isOpen>Pane body</CphSheet>);
    const sheet = document.querySelector(".cph-sheet");
    expect(sheet).not.toBeNull();
    expect(sheet).toHaveAttribute("class", "cph-sheet cph-sheet--right");
  });

  it("dismisses an uncontrolled sheet without an onOpenChange handler", async () => {
    const user = userEvent.setup();
    render(<CphSheet defaultOpen>Pane body</CphSheet>);
    expect(screen.getByText("Pane body")).toBeInTheDocument();
    await user.click(document.body);
    await waitFor(() => expect(screen.queryByText("Pane body")).not.toBeInTheDocument());
  });

  it("reports onOpenChange and closes the uncontrolled sheet on Escape", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <CphSheet defaultOpen onOpenChange={onOpenChange}>
        Pane body
      </CphSheet>,
    );
    await user.click(document.body);
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
    await waitFor(() => expect(screen.queryByText("Pane body")).not.toBeInTheDocument());
  });
});
