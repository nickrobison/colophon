import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CphTableStatus } from "./CphTableStatus";

describe("CphTableStatus", () => {
  it("renders unfiltered count copy with explicit singular and plural labels", () => {
    const { rerender } = render(
      <CphTableStatus
        count={128}
        total={128}
        itemSingular="source"
        itemPlural="sources"
        hint="Click a heading to sort"
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent("128 sources in the register");
    expect(screen.getByText("Click a heading to sort")).toBeVisible();

    rerender(<CphTableStatus count={1} total={1} itemSingular="entry" itemPlural="entries" />);
    expect(screen.getByRole("status")).toHaveTextContent("1 entry in the register");

    rerender(<CphTableStatus count={2} total={2} itemSingular="entry" itemPlural="entries" />);
    expect(screen.getByRole("status")).toHaveTextContent("2 entries in the register");
  });

  it("renders filtered, selected and action states", async () => {
    const user = userEvent.setup();
    const onClearFilters = vi.fn();
    const onClearSelection = vi.fn();
    render(
      <CphTableStatus
        count={42}
        total={128}
        selectedCount={3}
        hasFilters
        itemSingular="source"
        itemPlural="sources"
        onClearFilters={onClearFilters}
        onClearSelection={onClearSelection}
      />,
    );

    expect(screen.getByRole("status")).toHaveTextContent("42 sources of 128 total · 3 selected");
    await user.click(screen.getByRole("button", { name: "Clear filters" }));
    await user.click(screen.getByRole("button", { name: "Clear selection" }));
    expect(onClearFilters).toHaveBeenCalledTimes(1);
    expect(onClearSelection).toHaveBeenCalledTimes(1);
  });

  it("allows every piece of copy to be overridden", async () => {
    const user = userEvent.setup();
    const onClearFilters = vi.fn();
    const onClearSelection = vi.fn();
    const { rerender } = render(
      <CphTableStatus
        count={4}
        total={12}
        selectedCount={2}
        hasFilters
        itemSingular="sheet"
        itemPlural="sheets"
        formatCount={(count, label) => `${count} ${label}`}
        formatFilteredCount={(count, total, label) => `${count} of ${total} ${label}`}
        formatSelectedCount={(selected) => `${selected} picked`}
        clearFiltersLabel="Reset filters"
        clearSelectionLabel="Deselect all"
        onClearFilters={onClearFilters}
        onClearSelection={onClearSelection}
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent("4 of 12 sheets · 2 picked");
    await user.click(screen.getByRole("button", { name: "Reset filters" }));
    await user.click(screen.getByRole("button", { name: "Deselect all" }));
    expect(onClearFilters).toHaveBeenCalledTimes(1);
    expect(onClearSelection).toHaveBeenCalledTimes(1);

    rerender(
      <CphTableStatus
        count={12}
        total={12}
        itemSingular="sheet"
        itemPlural="sheets"
        formatCount={(count, label) => `${count} ${label} loaded`}
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent("12 sheets loaded");
  });

  it("omits actions when no handler is supplied or counts are empty", () => {
    render(<CphTableStatus count={10} total={10} onClearFilters={vi.fn()} />);
    expect(screen.queryByRole("button", { name: "Clear filters" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Clear selection" })).not.toBeInTheDocument();
  });

  it("renders loading copy with busy state and hides selection summary", () => {
    render(
      <CphTableStatus
        count={0}
        total={0}
        isLoading
        itemSingular="source"
        itemPlural="sources"
        selectedCount={2}
      />,
    );
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Loading sources…");
    expect(status).toHaveAttribute("aria-busy", "true");
    expect(status).not.toHaveTextContent("selected");
  });

  it("accepts a custom loading message", () => {
    render(
      <CphTableStatus
        count={0}
        total={0}
        isLoading
        itemPlural="sources"
        loadingLabel="Syncing sources…"
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Syncing sources…");
  });

  it("allows the count separator to be overridden", () => {
    render(
      <CphTableStatus
        count={42}
        total={128}
        selectedCount={3}
        itemSingular="source"
        itemPlural="sources"
        countSeparator=" | "
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent("42 sources of 128 total | 3 selected");
  });

  it("formats large numbers and merges a custom className", () => {
    const { container } = render(
      <CphTableStatus
        count={1200}
        total={1200}
        itemSingular="source"
        itemPlural="sources"
        className="mt-4"
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent("1,200 sources in the register");
    expect(container.firstElementChild?.classList.contains("cph-table__status")).toBe(true);
    expect(container.firstElementChild?.classList.contains("mt-4")).toBe(true);
  });
});
