/**
 * Unit tests for the TablesPage, ported from the play function of the deleted
 * TablesPage story (apps/demo/src/stories/TablesPage.stories.tsx).
 *
 * Deviations from the story, because the page has since been reworked:
 * - The story expected a status of "4 sources of 128 total" after typing
 *   "Logic of Scientific". The current page renders no status region, and
 *   the current demo data (apps/demo/src/data.ts) has no inquiry matching
 *   that query, so the test asserts the current filtering behavior: the
 *   Ledger register's data rows are all filtered out.
 * - The story clicked a checkbox named "Select The Logic of Scientific
 *   Discovery". The current page exposes per-row selection checkboxes
 *   named "Select row <id>" in the simple table; this test clicks
 *   "Select row KPL-041" and asserts that row becomes selected.
 * - The story expected a "Links" column header. The current register
 *   columns are ID, Inquiry, Owner, Sources, Stage; the closest current
 *   column header is "Sources". TanStack sorts descending first
 *   (sortDescFirst), so the sort interaction is clicked twice to reach
 *   aria-sort="ascending".
 */

import { CphProvider } from "@nickrobison/colophon";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { rows } from "../data";
import { TablesPage } from "./TablesPage";

function renderTablesPage() {
  return render(
    <CphProvider>
      <TablesPage />
    </CphProvider>,
  );
}

function ledger() {
  return screen.getByRole("table", { name: "Ledger register" });
}

describe("TablesPage", () => {
  it("filters the register when a search is typed", async () => {
    const user = userEvent.setup();
    renderTablesPage();

    const search = screen.getByRole("searchbox", { name: "Search table" });
    await user.type(search, "Logic of Scientific");

    // The toolbar reveals its "Clear search" action once a query is set.
    expect(screen.getByRole("button", { name: "Clear search" })).toBeInTheDocument();

    const table = ledger();
    // No current row matches the query, so the Ledger register's data
    // rows are all filtered out.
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
    await user.type(search, "Logic of Scientific");
    await user.click(screen.getByRole("button", { name: "Clear search" }));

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
