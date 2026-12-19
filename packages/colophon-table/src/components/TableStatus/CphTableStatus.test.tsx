import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CphTableStatus } from "./CphTableStatus";

describe("CphTableStatus", () => {
  it("renders unfiltered count copy with pluralization and hint", () => {
    const { rerender } = render(
      <CphTableStatus count={128} total={128} itemLabel="sources" hint="Click a heading to sort" />,
    );
    expect(screen.getByRole("status")).toHaveTextContent("128 sources in the register");
    expect(screen.getByText("Click a heading to sort")).toBeVisible();

    rerender(<CphTableStatus count={1} total={1} itemLabel="sources" />);
    expect(screen.getByRole("status")).toHaveTextContent("1 source in the register");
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
        itemLabel="sources"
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
        itemLabel="sources"
        selectedCount={2}
        loadingLabel="Loading sources…"
      />,
    );
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Loading sources…");
    expect(status).toHaveAttribute("aria-busy", "true");
    expect(status).not.toHaveTextContent("selected");
  });

  it("formats large numbers and merges a custom className", () => {
    const { container } = render(
      <CphTableStatus count={1200} total={1200} itemLabel="sources" className="mt-4" />,
    );
    expect(screen.getByRole("status")).toHaveTextContent("1,200 sources in the register");
    expect(container.firstElementChild?.classList.contains("cph-table__status")).toBe(true);
    expect(container.firstElementChild?.classList.contains("mt-4")).toBe(true);
  });
});
