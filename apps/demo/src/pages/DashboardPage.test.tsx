import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import { ConfigTestProviders } from "../testProviders";
import { DashboardPage } from "./DashboardPage";

const NOTE_PATTERN = /The corpus now supports a direct comparison/;

function renderDashboardPage() {
  return render(
    <ConfigTestProviders>
      <DashboardPage />
    </ConfigTestProviders>,
  );
}

afterEach(() => {
  window.history.replaceState({}, "", "/");
});

describe("DashboardPage", () => {
  it("starts with the first inquiry card expanded, so its note is visible", () => {
    renderDashboardPage();

    expect(screen.getByText(NOTE_PATTERN)).toBeVisible();
  });

  it("hides the first inquiry note when the Close note button is clicked", async () => {
    const user = userEvent.setup();
    renderDashboardPage();

    expect(screen.getByText(NOTE_PATTERN)).toBeVisible();

    await user.click(screen.getAllByRole("button", { name: "Close note" })[0]!);

    expect(screen.queryByText(NOTE_PATTERN)).not.toBeInTheDocument();
  });

  it("shows the first inquiry note again when the Read note button is clicked", async () => {
    const user = userEvent.setup();
    renderDashboardPage();

    expect(screen.getByText(NOTE_PATTERN)).toBeVisible();

    await user.click(screen.getAllByRole("button", { name: "Close note" })[0]!);
    await user.click(screen.getAllByRole("button", { name: "Read note" })[0]!);

    expect(screen.getByText(NOTE_PATTERN)).toBeVisible();
  });

  it("switches the inquiry panel to the table view when the Table view button is clicked", async () => {
    const user = userEvent.setup();
    renderDashboardPage();

    await user.click(screen.getByRole("button", { name: "Table view" }));

    expect(screen.getByRole("grid", { name: "Inquiries" })).toBeVisible();
  });

  it("applies dense density to the shell when the Dense density radio is clicked", async () => {
    const user = userEvent.setup();
    renderDashboardPage();

    const dense = screen.getByRole("radio", { name: "Dense density" });
    await user.click(dense);

    expect(dense).toHaveAttribute("data-selected", "true");
    expect(document.querySelector(".cph-root")).toHaveAttribute("data-density", "dense");
    expect(screen.getByRole("listbox", { name: "Workspace" })).toBeVisible();
  });

  it("shows full detail at comfortable density", () => {
    renderDashboardPage();
    expect(screen.queryByRole("region", { name: "Dashboard summary" })).not.toBeInTheDocument();
    expect(screen.getByRole("complementary", { name: "Insight panel" })).toBeVisible();
    expect(screen.getByTestId("graph-wrap")).toBeVisible();
    expect(screen.getByTestId("graph-annotation")).toBeVisible();
    expect(screen.getByRole("heading", { name: "Dominant fields" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "Evidence ledger" })).toBeVisible();
    expect(screen.getByText(/Trace the ideas, people, and evidence/)).toBeVisible();
  });

  it("compact density replaces narrative detail with a summary", async () => {
    const user = userEvent.setup();
    renderDashboardPage();

    await user.click(screen.getByRole("radio", { name: "Compact density" }));

    expect(screen.getByRole("region", { name: "Dashboard summary" })).toBeVisible();
    expect(screen.queryByRole("complementary", { name: "Insight panel" })).not.toBeInTheDocument();
    expect(screen.queryByTestId("graph-annotation")).not.toBeInTheDocument();
    expect(screen.getByTestId("graph-wrap")).toBeVisible();
    expect(screen.getByRole("heading", { name: "Dominant fields" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "Evidence ledger" })).toBeVisible();
    expect(screen.queryByText(/Trace the ideas, people, and evidence/)).not.toBeInTheDocument();
  });

  it("dense density shows a summary-first data view with table default", async () => {
    const user = userEvent.setup();
    renderDashboardPage();

    await user.click(screen.getByRole("radio", { name: "Dense density" }));

    expect(screen.getByRole("region", { name: "Dashboard summary" })).toBeVisible();
    expect(screen.queryByTestId("graph-wrap")).not.toBeInTheDocument();
    expect(screen.queryByRole("complementary", { name: "Insight panel" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Dominant fields" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Evidence ledger" })).not.toBeInTheDocument();
    expect(screen.getByRole("grid", { name: "Inquiries" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Table view" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "Cards view" })).toBeVisible();
  });

  it("keeps an explicit view choice over the dense table default", async () => {
    window.history.replaceState({}, "", "/?view=cards");
    const user = userEvent.setup();
    renderDashboardPage();

    await user.click(screen.getByRole("radio", { name: "Dense density" }));

    expect(screen.queryByRole("grid", { name: "Inquiries" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cards view" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(
      screen.getByRole("heading", { name: "The observable roots of civic order" }),
    ).toBeVisible();
  });
});
