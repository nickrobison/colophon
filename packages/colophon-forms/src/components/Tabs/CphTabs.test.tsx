import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CphTabs } from "./CphTabs";

const tabs = [
  { id: "single", label: "Single file", content: "Upload a single metadata file to begin." },
  { id: "bulk", label: "Bulk directory", content: "Drop a directory of files to import in bulk." },
];

describe("CphTabs", () => {
  it("renders the tablist and selects the first tab by default", () => {
    render(<CphTabs tabs={tabs} aria-label="Import mode" />);
    expect(screen.getByRole("tablist", { name: "Import mode" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Single file" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByText("Upload a single metadata file to begin.")).toBeVisible();
    expect(
      screen.queryByText("Drop a directory of files to import in bulk."),
    ).not.toBeInTheDocument();
  });

  it("renders only the selected panel", () => {
    render(<CphTabs tabs={tabs} defaultValue="bulk" aria-label="Import mode" />);
    expect(screen.getByRole("tab", { name: "Bulk directory" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByText("Drop a directory of files to import in bulk.")).toBeVisible();
    expect(screen.queryByText("Upload a single metadata file to begin.")).not.toBeInTheDocument();
  });

  it("respects a controlled value", () => {
    render(<CphTabs tabs={tabs} value="bulk" aria-label="Import mode" />);
    expect(screen.getByRole("tab", { name: "Bulk directory" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByText("Drop a directory of files to import in bulk.")).toBeVisible();
    expect(screen.queryByText("Upload a single metadata file to begin.")).not.toBeInTheDocument();
  });

  it("fires onChange with the selected tab id on click", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(
      <CphTabs tabs={tabs} defaultValue="single" onChange={onChange} aria-label="Import mode" />,
    );
    await user.click(screen.getByRole("tab", { name: "Bulk directory" }));
    expect(onChange).toHaveBeenCalledWith("bulk");
    expect(screen.getByText("Drop a directory of files to import in bulk.")).toBeVisible();
  });

  it("keeps the controlled selection until the parent updates the value", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(
      <CphTabs tabs={tabs} value="single" onChange={onChange} aria-label="Import mode" />,
    );
    await user.click(screen.getByRole("tab", { name: "Bulk directory" }));
    expect(onChange).toHaveBeenCalledWith("bulk");
    expect(screen.getByText("Upload a single metadata file to begin.")).toBeVisible();

    rerender(<CphTabs tabs={tabs} value="bulk" onChange={onChange} aria-label="Import mode" />);
    expect(screen.getByText("Drop a directory of files to import in bulk.")).toBeVisible();
  });

  it("renders the tablist vertically when orientation is vertical", () => {
    render(<CphTabs tabs={tabs} orientation="vertical" aria-label="Import mode" />);
    expect(screen.getByRole("tablist", { name: "Import mode" })).toHaveAttribute(
      "data-orientation",
      "vertical",
    );
  });

  it("defaults the tablist to horizontal orientation", () => {
    render(<CphTabs tabs={tabs} aria-label="Import mode" />);
    expect(screen.getByRole("tablist", { name: "Import mode" })).toHaveAttribute(
      "data-orientation",
      "horizontal",
    );
  });

  it("does not select or fire onChange for a disabled tab", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    const lockedTabs = [
      { id: "single", label: "Single file", content: "Upload a single metadata file to begin." },
      {
        id: "bulk",
        label: "Bulk directory",
        isDisabled: true,
        content: "Drop a directory of files to import in bulk.",
      },
    ];
    render(
      <CphTabs
        tabs={lockedTabs}
        defaultValue="single"
        onChange={onChange}
        aria-label="Import mode"
      />,
    );

    const bulkTab = screen.getByRole("tab", { name: "Bulk directory" });
    expect(bulkTab).toHaveAttribute("data-disabled");

    // A disabled tab cannot be selected, so the current panel is untouched.
    await user.click(bulkTab);
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByText("Upload a single metadata file to begin.")).toBeVisible();
    expect(
      screen.queryByText("Drop a directory of files to import in bulk."),
    ).not.toBeInTheDocument();
  });

  it("supports arrow key navigation between tabs", async () => {
    const user = userEvent.setup();
    render(<CphTabs tabs={tabs} aria-label="Import mode" />);
    const first = screen.getByRole("tab", { name: "Single file" });
    await user.tab();
    expect(first).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Bulk directory" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByText("Drop a directory of files to import in bulk.")).toBeVisible();

    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("tab", { name: "Single file" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByText("Upload a single metadata file to begin.")).toBeVisible();
  });
});
