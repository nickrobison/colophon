import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "react-aria-components";
import { describe, expect, it, vi } from "vitest";

import { CphSortFilterSheet, type CphSortFilterSheetProps } from "./CphSortFilterSheet";

const defaultProps = {
  children: <div data-testid="sheet-content">Sheet content</div>,
  trigger: <button data-testid="trigger">Open Sheet</button>,
};

async function openSheet(props: Partial<CphSortFilterSheetProps> = {}) {
  const user = userEvent.setup();
  const view = render(<CphSortFilterSheet {...defaultProps} {...props} />);
  await user.click(view.getByTestId("trigger"));
  return { user, ...view };
}

describe("CphSortFilterSheet", () => {
  it("renders trigger element", () => {
    render(<CphSortFilterSheet {...defaultProps} />);
    expect(screen.getByTestId("trigger")).toBeInTheDocument();
  });

  it("opens sheet when trigger is clicked", async () => {
    await openSheet();
    expect(screen.getByTestId("sort-filter-sheet")).toBeInTheDocument();
  });

  it("renders dialog semantics when open", async () => {
    await openSheet();
    const sheet = screen.getByTestId("sort-filter-sheet");
    // axe's aria-allowed-attr rejects aria-modal on plain divs; modal behavior
    // (focus trap, Escape, sibling aria-hidden) comes from RAC's ModalOverlay.
    expect(screen.getByTestId("sort-filter-sheet-modal")).not.toHaveAttribute("aria-modal");
    expect(sheet).toHaveAttribute("role", "dialog");
  });

  it("closes sheet when close button is clicked", async () => {
    const onOpenChange = vi.fn();
    const { user } = await openSheet({ onOpenChange });
    await user.click(screen.getByRole("button", { name: "Close sort & filter" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("closes sheet when Done button is clicked", async () => {
    const onOpenChange = vi.fn();
    const { user } = await openSheet({ onOpenChange });
    await user.click(screen.getByRole("button", { name: "Done" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("replaces the Done action with styled, class-preserving custom footer actions", async () => {
    const onOpenChange = vi.fn();
    const onReset = vi.fn();
    const { user, getByRole, queryByRole } = await openSheet({
      onOpenChange,
      actions: (
        <>
          <Button className="cph-test-custom-action" onPress={onReset}>
            Reset filters
          </Button>
          <Button slot="close">Show 42 sources</Button>
        </>
      ),
    });
    expect(queryByRole("button", { name: "Done" })).not.toBeInTheDocument();
    const reset = getByRole("button", { name: "Reset filters" });
    expect(reset).toHaveClass("cph-table__sheet-action-btn", "cph-test-custom-action");
    expect(getByRole("button", { name: "Show 42 sources" })).toHaveClass(
      "cph-table__sheet-action-btn",
    );
    await user.click(reset);
    expect(onReset).toHaveBeenCalledTimes(1);
    await user.click(getByRole("button", { name: "Show 42 sources" }));
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
  });

  it("recursively styles actions nested in fragments", async () => {
    const { getByRole } = await openSheet({
      actions: (
        <>
          <>
            <Button>Nested reset</Button>
          </>
          <Button>Apply</Button>
        </>
      ),
    });
    expect(getByRole("button", { name: "Nested reset" })).toHaveClass(
      "cph-table__sheet-action-btn",
    );
    expect(getByRole("button", { name: "Apply" })).toHaveClass("cph-table__sheet-action-btn");
  });

  it("closes sheet on Escape key", async () => {
    const onOpenChange = vi.fn();
    const { user } = await openSheet({ onOpenChange });
    await user.keyboard("[Escape]");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("renders title in heading", async () => {
    await openSheet({ title: "Custom Title" });
    expect(screen.getByRole("heading", { name: "Custom Title" })).toBeInTheDocument();
  });

  it("renders description when provided", async () => {
    await openSheet({ description: "Manage sorting and filtering options" });
    expect(screen.getByText("Manage sorting and filtering options")).toBeInTheDocument();
  });

  it("renders children content", async () => {
    await openSheet();
    expect(screen.getByTestId("sheet-content")).toBeInTheDocument();
  });

  it("applies cph-table__sheet class", async () => {
    await openSheet();
    expect(screen.getByTestId("sort-filter-sheet")).toHaveClass("cph-table__sheet");
  });

  it("forwards additional props to dialog", async () => {
    await openSheet({ id: "custom-sheet" });
    expect(screen.getByTestId("sort-filter-sheet")).toHaveAttribute("id", "custom-sheet");
  });

  it("uses controlled isOpen prop", async () => {
    render(<CphSortFilterSheet {...defaultProps} isOpen={true} />);
    expect(screen.getByTestId("sort-filter-sheet")).toBeInTheDocument();
  });

  it("uses uncontrolled defaultOpen prop", async () => {
    render(<CphSortFilterSheet {...defaultProps} defaultOpen={true} />);
    expect(screen.getByTestId("sort-filter-sheet")).toBeInTheDocument();
  });

  it("does not render sheet when closed", () => {
    render(<CphSortFilterSheet {...defaultProps} isOpen={false} />);
    expect(screen.queryByTestId("sort-filter-sheet")).not.toBeInTheDocument();
  });

  it("forwards consumer data attributes and style to the dialog", () => {
    render(
      <CphSortFilterSheet
        {...defaultProps}
        isOpen={true}
        data-track="sheet"
        style={{ zIndex: 7 }}
        aria-label="Custom sheet"
      >
        <div data-testid="sheet-content">Sheet content</div>
      </CphSortFilterSheet>,
    );
    const sheet = screen.getByTestId("sort-filter-sheet");
    expect(sheet).toHaveAttribute("data-track", "sheet");
    expect(sheet).toHaveAttribute("aria-label", "Custom sheet");
    expect(sheet).toHaveStyle({ zIndex: "7" });
  });

  it("generates unique title ids for multiple sheets", () => {
    render(
      <>
        <CphSortFilterSheet isOpen={true} description="First sheet">
          <div>First</div>
        </CphSortFilterSheet>
        <CphSortFilterSheet isOpen={true} description="Second sheet">
          <div>Second</div>
        </CphSortFilterSheet>
      </>,
    );
    const sheets = screen.getAllByTestId("sort-filter-sheet");
    expect(sheets).toHaveLength(2);
    const labelledBy = sheets.map((sheet) => sheet.getAttribute("aria-labelledby"));
    expect(labelledBy[0]).toMatch(/^cph-sort-filter-sheet-title-/);
    expect(labelledBy[1]).toMatch(/^cph-sort-filter-sheet-title-/);
    expect(new Set(labelledBy).size).toBe(2);
    const describedBy = sheets.map((sheet) => sheet.getAttribute("aria-describedby"));
    expect(new Set(describedBy).size).toBe(2);
    for (const id of describedBy) {
      expect(document.getElementById(id ?? "")).toHaveTextContent(/sheet$/i);
    }
  });
});
