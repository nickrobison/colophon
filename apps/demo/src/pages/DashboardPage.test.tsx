import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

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
});
