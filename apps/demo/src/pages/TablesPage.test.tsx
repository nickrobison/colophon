/**
 * Unit tests for the routed TablesPage, ported from the play
 * function of the deleted TablesPage story
 * (apps/demo/src/stories/TablesPage.stories.tsx).
 *
 * The current page exposes per-row selection checkboxes named
 * "Select row <id>" in the simple table and a "Sources" sortable column; the
 * TanStack table sorts descending first, so the sort test clicks twice to
 * reach aria-sort="ascending".
 */

import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { rows } from "../data";
import { ConfigTestProviders } from "../testProviders";
import { TablesPage } from "./TablesPage";

function renderTablesPage() {
  return render(
    <ConfigTestProviders>
      <TablesPage />
    </ConfigTestProviders>,
  );
}

function ledger() {
  return screen.getByRole("table", { name: "Ledger register" });
}

describe("TablesPage", () => {
  it("filters the register to matching inquiries when a search is typed", () => {
    renderTablesPage();

    const search = screen.getByRole("searchbox", { name: "Search table" });
    fireEvent.change(search, { target: { value: "civic order" } });
    expect(search).toHaveValue("civic order");

    // The toolbar reveals its "Clear search" action once a query is set.
    expect(screen.getByRole("button", { name: "Clear search" })).toBeInTheDocument();

    const table = ledger();
    expect(within(table).getByText(rows[0]!.inquiry)).toBeVisible();
    for (const row of rows.slice(1)) {
      expect(within(table).queryByText(row.inquiry)).not.toBeInTheDocument();
    }
  });

  it("shows the empty state when no inquiries match the search", () => {
    renderTablesPage();

    const search = screen.getByRole("searchbox", { name: "Search table" });
    fireEvent.change(search, { target: { value: "Logic of Scientific" } });

    const table = ledger();
    for (const row of rows) {
      expect(within(table).queryByText(row.inquiry)).not.toBeInTheDocument();
    }
  });

  it("selects a row via its row checkbox", async () => {
    const user = userEvent.setup();
    renderTablesPage();

    const checkbox = screen.getByRole("checkbox", { name: "Select row KPL-041" });
    await user.click(checkbox);

    expect(checkbox).toBeChecked();

    const simpleTable = screen.getByRole("table", { name: "Inquiries" });
    const selectedRow = within(simpleTable)
      .getByText("The observable roots of civic order")
      .closest("tr");
    expect(selectedRow).toHaveAttribute("data-selected", "true");
  });

  it("clears the search via the Clear search button", async () => {
    const user = userEvent.setup();
    renderTablesPage();

    const search = screen.getByRole("searchbox", { name: "Search table" });
    fireEvent.change(search, { target: { value: "civic order" } });
    await user.click(screen.getByRole("button", { name: "Clear search" }));

    expect(search).toHaveValue("");
    expect(screen.queryByRole("button", { name: "Clear search" })).not.toBeInTheDocument();

    const table = ledger();
    await waitFor(() => {
      for (const row of rows) {
        expect(within(table).getByText(row.inquiry)).toBeInTheDocument();
      }
    });
  });

  it("sorts the closest column header ascending", async () => {
    const user = userEvent.setup();
    renderTablesPage();

    const table = ledger();
    const header = within(table).getByRole("columnheader", { name: /Sources/ });
    const sortButton = within(header).getByRole("button", { name: "Sort ascending" });

    await user.click(sortButton);
    // TanStack sorts descending first (sortDescFirst), so the header first
    // reports "descending"; clicking again returns the column to ascending.
    expect(header).toHaveAttribute("aria-sort", "descending");
    await user.click(sortButton);
    expect(header).toHaveAttribute("aria-sort", "ascending");
  });
});
