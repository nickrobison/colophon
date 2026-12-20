import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { parsePageSizeKey } from "../../table/pageSize";
import { CphPagination } from "./CphPagination";

describe("CphPagination", () => {
  const defaultProps = {
    currentPage: 2,
    totalPages: 5,
    onPageChange: vi.fn(),
    pageSize: 12 as const,
    onPageSizeChange: vi.fn(),
  };

  it("renders pagination nav landmark", () => {
    render(<CphPagination {...defaultProps} />);
    expect(screen.getByRole("navigation", { name: "Pagination" })).toBeInTheDocument();
  });

  it("shows current page and total pages", () => {
    render(<CphPagination {...defaultProps} />);
    expect(screen.getByText("Page 2 of 5")).toBeInTheDocument();
  });

  it("disables Previous button on first page", () => {
    render(<CphPagination {...defaultProps} currentPage={1} />);
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();
  });

  it("disables Next button on last page", () => {
    render(<CphPagination {...defaultProps} currentPage={5} />);
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
  });

  it("calls onPageChange when Previous is clicked", async () => {
    const user = userEvent.setup();
    render(<CphPagination {...defaultProps} />);
    await user.click(screen.getByRole("button", { name: "Previous page" }));
    expect(defaultProps.onPageChange).toHaveBeenCalledWith(1);
  });

  it("calls onPageChange when Next is clicked", async () => {
    const user = userEvent.setup();
    render(<CphPagination {...defaultProps} />);
    await user.click(screen.getByRole("button", { name: "Next page" }));
    expect(defaultProps.onPageChange).toHaveBeenCalledWith(3);
  });

  it("renders page size select with PAGE_SIZES options", () => {
    render(<CphPagination {...defaultProps} />);
    // React Aria Components 1.21.1 exposes Select's trigger as a button, not a combobox.
    const select = screen.getByRole("button", { name: /rows per page/i });
    expect(select).toBeInTheDocument();
    expect(select).toHaveTextContent("12");
  });

  it("calls onPageSizeChange when page size changes", async () => {
    const user = userEvent.setup();
    render(<CphPagination {...defaultProps} />);
    const select = screen.getByRole("button", { name: /rows per page/i });
    await user.click(select);
    await user.click(screen.getByRole("option", { name: "20" }));
    expect(defaultProps.onPageSizeChange).toHaveBeenCalledWith(20);
  });

  it("renders a polite item range when totalItems is supplied", () => {
    const { rerender } = render(<CphPagination {...defaultProps} totalItems={128} />);
    const range = screen.getByText("13–24 of 128 · 12 per page");
    expect(range).toBeVisible();
    expect(range).toHaveAttribute("aria-live", "polite");

    rerender(<CphPagination {...defaultProps} currentPage={1} totalItems={128} />);
    expect(screen.getByText("1–12 of 128 · 12 per page")).toBeVisible();

    rerender(<CphPagination {...defaultProps} currentPage={3} totalPages={3} totalItems={25} />);
    expect(screen.getByText("25 of 25 · 12 per page")).toBeVisible();

    rerender(<CphPagination {...defaultProps} currentPage={1} totalPages={1} totalItems={0} />);
    expect(screen.getByText("0 of 0 · 12 per page")).toBeVisible();
  });

  it("omits the range when totalItems is absent", () => {
    render(<CphPagination {...defaultProps} />);
    expect(document.querySelector(".cph-table__pagination-range")).toBeNull();
  });

  it("hides the page size control and drops its handler requirement when showPageSizeControl is false", () => {
    render(
      <CphPagination
        currentPage={2}
        totalPages={5}
        onPageChange={vi.fn()}
        pageSize={12}
        showPageSizeControl={false}
      />,
    );
    expect(screen.queryByRole("button", { name: /rows per page/i })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous page" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Next page" })).toBeVisible();
    expect(screen.getByText("Page 2 of 5")).toBeVisible();
  });

  it("overrides the pagination copy props", () => {
    render(
      <CphPagination
        {...defaultProps}
        totalItems={128}
        navLabel="Pager"
        previousLabel="Back"
        nextLabel="Forward"
        previousPageAriaLabel="Zurück"
        nextPageAriaLabel="Weiter"
        pageLabel={(currentPage, totalPages) => `Slide ${currentPage} of ${totalPages}`}
        rowsPerPageLabel="Entries per page"
        rowsPerPageAriaLabel="Entries"
        rangeSeparator=" | "
        perPageSuffix={(pageSize) => `${pageSize} each`}
      />,
    );
    expect(screen.getByRole("navigation", { name: "Pager" })).toBeInTheDocument();
    expect(screen.getByText("Back")).toBeVisible();
    expect(screen.getByText("Forward")).toBeVisible();
    expect(screen.getByText("Slide 2 of 5")).toBeVisible();
    expect(screen.getByText("Entries per page:")).toBeVisible();
    expect(screen.getByRole("button", { name: /Entries/ })).toBeInTheDocument();
    expect(screen.getByText("13–24 of 128 | 12 each")).toBeVisible();
  });

  it("applies cph-table__pagination class", () => {
    render(<CphPagination {...defaultProps} />);
    expect(screen.getByTestId("pagination")).toHaveClass("cph-table__pagination");
  });

  it("forwards additional props to root div", () => {
    render(<CphPagination {...defaultProps} id="custom-pagination" />);
    expect(screen.getByTestId("pagination")).toHaveAttribute("id", "custom-pagination");
  });
});

describe("parsePageSizeKey", () => {
  it("resolves string keys for supported sizes", () => {
    expect(parsePageSizeKey("8")).toBe(8);
    expect(parsePageSizeKey("12")).toBe(12);
    expect(parsePageSizeKey("20")).toBe(20);
  });

  it("returns undefined for null", () => {
    expect(parsePageSizeKey(null)).toBeUndefined();
  });

  it("returns undefined for non-string keys", () => {
    expect(parsePageSizeKey(20)).toBeUndefined();
  });

  it("returns undefined for strings that are not page sizes", () => {
    expect(parsePageSizeKey("bogus")).toBeUndefined();
    expect(parsePageSizeKey("10")).toBeUndefined();
  });
});
