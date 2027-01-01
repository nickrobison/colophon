import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CphInquiryRegister } from "./CphInquiryRegister";
const rows = [
  {
    id: "KPL-041",
    inquiry: "Civic order",
    owner: "Ada Mercer",
    sources: 128,
    stageLabel: "Synthesis",
    stages: ["done", "done", "done", "progress", "todo"] as const,
    updated: "12 min ago",
    note: "Comparison ready.",
    concepts: ["Empiricism", "Civic order"],
  },
];
const multipleRows = [
  ...rows,
  {
    id: "KPL-038",
    inquiry: "Natural citizen",
    owner: "Jon Bell",
    sources: 84,
    stageLabel: "Analysis",
    updated: "Yesterday",
    note: "Annotations contested.",
    concepts: [],
  },
];
describe("CphInquiryRegister", () => {
  it("expands detail row on toggle", async () => {
    const user = userEvent.setup();
    render(<CphInquiryRegister rows={rows} />);
    expect(screen.queryByText("Comparison ready.")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Expand Civic order" }));
    expect(screen.getByText("Comparison ready.")).toBeVisible();
  });
  it("collapses a row toggled open in uncontrolled mode", async () => {
    const user = userEvent.setup();
    const onExpandedIdsChange = vi.fn();
    render(<CphInquiryRegister rows={rows} onExpandedIdsChange={onExpandedIdsChange} />);
    await user.click(screen.getByRole("button", { name: "Expand Civic order" }));
    expect(screen.getByText("Comparison ready.")).toBeVisible();
    expect(onExpandedIdsChange).toHaveBeenCalledWith(["KPL-041"]);
    await user.click(screen.getByRole("button", { name: "Collapse Civic order" }));
    expect(screen.queryByText("Comparison ready.")).toBeNull();
    expect(onExpandedIdsChange).toHaveBeenLastCalledWith([]);
  });
  it("keeps expansion attached to the right row without missing-key warnings", async () => {
    const user = userEvent.setup();
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<CphInquiryRegister rows={multipleRows} />);
    await user.click(screen.getByRole("button", { name: "Expand Natural citizen" }));
    expect(screen.getByText("Annotations contested.")).toBeVisible();
    expect(screen.queryByText("Comparison ready.")).toBeNull();
    expect(
      consoleError.mock.calls.some((call) =>
        call.some((part) => String(part).includes('unique "key" prop')),
      ),
    ).toBe(false);
    consoleError.mockRestore();
  });
  it("renders stages, linked concepts and the open-inquiry action", async () => {
    const user = userEvent.setup();
    const onOpenInquiry = vi.fn();
    const { container } = render(<CphInquiryRegister rows={rows} onOpenInquiry={onOpenInquiry} />);
    expect(container.querySelector(".cph-metro-progress")).not.toBeNull();
    await user.click(screen.getByRole("button", { name: "Expand Civic order" }));
    expect(screen.getByText("Empiricism")).toBeVisible();
    expect(screen.getByText("Linked concepts")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Open inquiry" }));
    expect(onOpenInquiry).toHaveBeenCalledWith(rows[0]);
  });
  it("uses the latest onOpenInquiry after the parent re-renders", async () => {
    const user = userEvent.setup();
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = render(<CphInquiryRegister rows={rows} onOpenInquiry={first} />);
    await user.click(screen.getByRole("button", { name: "Expand Civic order" }));
    rerender(<CphInquiryRegister rows={rows} onOpenInquiry={second} />);
    await user.click(screen.getByRole("button", { name: "Open inquiry" }));
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith(rows[0]);
  });

  it("supports controlled expansion ids", async () => {
    const user = userEvent.setup();
    const onExpandedIdsChange = vi.fn();
    const { rerender } = render(
      <CphInquiryRegister
        rows={multipleRows}
        expandedIds={[]}
        onExpandedIdsChange={onExpandedIdsChange}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Expand Natural citizen" }));
    expect(onExpandedIdsChange).toHaveBeenCalledWith(["KPL-038"]);
    expect(screen.queryByText("Annotations contested.")).toBeNull();
    rerender(
      <CphInquiryRegister
        rows={multipleRows}
        expandedIds={["KPL-038"]}
        onExpandedIdsChange={onExpandedIdsChange}
      />,
    );
    expect(screen.getByText("Annotations contested.")).toBeVisible();
  });

  it("renders the default column headers and sr-only expand label", () => {
    const { container } = render(<CphInquiryRegister rows={rows} />);
    expect(screen.getByText("Inquiry")).toBeVisible();
    expect(screen.getByText("Researcher")).toBeVisible();
    expect(screen.getByText("Sources")).toBeVisible();
    expect(screen.getByText("Stage")).toBeVisible();
    expect(screen.getByText("Updated")).toBeVisible();
    expect(container.querySelector(".cph-sr-only")?.textContent).toBe("Expand");
  });

  it("overrides column headers, row toggle words and detail row copy", async () => {
    const user = userEvent.setup();
    const onOpenInquiry = vi.fn();
    render(
      <CphInquiryRegister
        rows={rows}
        expandLabel="Reveal"
        collapseLabel="Conceal"
        inquiryColumnLabel="Question"
        researcherColumnLabel="Analyst"
        sourcesColumnLabel="Docs"
        stageColumnLabel="Phase"
        updatedColumnLabel="Modified"
        noteEyebrow="Research notes"
        conceptsEyebrow="Related topics"
        openInquiryLabel="Open full dossier"
        onOpenInquiry={onOpenInquiry}
      />,
    );
    expect(screen.getByText("Question")).toBeVisible();
    expect(screen.getByText("Analyst")).toBeVisible();
    expect(screen.getByText("Docs")).toBeVisible();
    expect(screen.getByText("Phase")).toBeVisible();
    expect(screen.getByText("Modified")).toBeVisible();
    expect(screen.queryByText("Inquiry")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Reveal Civic order" }));
    expect(screen.getByRole("button", { name: "Conceal Civic order" })).toBeVisible();
    expect(screen.getByText("Research notes")).toBeVisible();
    expect(screen.getByText("Related topics")).toBeVisible();
    expect(screen.queryByText("Linked concepts")).toBeNull();
    expect(screen.getByRole("button", { name: "Open full dossier" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Conceal Civic order" }));
    expect(screen.queryByText("Research notes")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Reveal Civic order" }));
    await user.click(screen.getByRole("button", { name: "Open full dossier" }));
    expect(onOpenInquiry).toHaveBeenCalledWith(rows[0]);
  });

  it("renders the default research note eyebrow", async () => {
    const user = userEvent.setup();
    render(<CphInquiryRegister rows={rows} />);
    await user.click(screen.getByRole("button", { name: "Expand Civic order" }));
    expect(screen.getByText("Research note")).toBeVisible();
  });

  it("removes only the collapsed row from expanded ids", async () => {
    const user = userEvent.setup();
    render(<CphInquiryRegister rows={multipleRows} />);
    await user.click(screen.getByRole("button", { name: "Expand Civic order" }));
    await user.click(screen.getByRole("button", { name: "Expand Natural citizen" }));
    expect(screen.getByText("Comparison ready.")).toBeVisible();
    expect(screen.getByText("Annotations contested.")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Collapse Civic order" }));
    expect(screen.queryByText("Comparison ready.")).toBeNull();
    expect(screen.getByText("Annotations contested.")).toBeVisible();
  });

  it("marks expanded rows with the expanded class", async () => {
    const user = userEvent.setup();
    const { container } = render(<CphInquiryRegister rows={rows} />);
    await user.click(screen.getByRole("button", { name: "Expand Civic order" }));
    expect(container.querySelector(".cph-inquiry-table__row--expanded")).not.toBeNull();
  });

  it("omits linked concepts when a row has none", async () => {
    const user = userEvent.setup();
    render(<CphInquiryRegister rows={multipleRows} />);
    await user.click(screen.getByRole("button", { name: "Expand Natural citizen" }));
    expect(screen.queryByText("Linked concepts")).toBeNull();
  });

  it("omits the open inquiry action without a handler", async () => {
    const user = userEvent.setup();
    render(<CphInquiryRegister rows={rows} />);
    await user.click(screen.getByRole("button", { name: "Expand Civic order" }));
    expect(screen.queryByRole("button", { name: "Open inquiry" })).toBeNull();
  });
});
