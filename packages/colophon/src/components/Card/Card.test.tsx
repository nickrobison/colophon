import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CphProvider } from "../../theme/CphProvider";
import { CphCard } from "./Card";
const props = {
  id: "KPL-041",
  title: "The observable roots of civic order",
  owner: "Ada Mercer",
  sources: 128,
  stageLabel: "Synthesis",
  note: "Corpus supports comparison.",
  concepts: ["Empiricism"],
};
describe("CphCard", () => {
  it("expands research note on toggle", async () => {
    const user = userEvent.setup();
    render(
      <CphProvider>
        <CphCard {...props} />
      </CphProvider>,
    );
    expect(screen.queryByText("Corpus supports comparison.")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Read note" }));
    expect(screen.getByText("Corpus supports comparison.")).toBeVisible();
  });
  it("starts expanded from defaultExpanded", () => {
    render(<CphCard {...props} defaultExpanded />);
    expect(screen.getByText("Corpus supports comparison.")).toBeVisible();
    expect(screen.getByRole("button", { name: "Close note" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });
  it("reports expansion changes through onExpandedChange in uncontrolled mode", async () => {
    const user = userEvent.setup();
    const onExpandedChange = vi.fn();
    render(<CphCard {...props} onExpandedChange={onExpandedChange} />);
    await user.click(screen.getByRole("button", { name: "Read note" }));
    expect(onExpandedChange).toHaveBeenCalledWith(true);
    expect(screen.getByText("Corpus supports comparison.")).toBeVisible();
  });
  it("marks featured card", () => {
    render(<CphCard {...props} featured />);
    expect(document.querySelector(".cph-card--featured")).not.toBeNull();
  });
  it("renders CASE folio, id, stage progress, updated, concepts and note action", async () => {
    const user = userEvent.setup();
    const onOpenInquiry = vi.fn();
    const { container } = render(
      <CphCard
        {...props}
        index={0}
        stages={["done", "done", "done", "progress", "todo"]}
        updated="12 min ago"
        onOpenInquiry={onOpenInquiry}
      />,
    );
    expect(screen.getByText("CASE 01")).toBeVisible();
    expect(screen.getByText("KPL-041")).toBeVisible();
    expect(screen.getByText("Ada Mercer · 128 indexed sources")).toBeVisible();
    expect(screen.getByText("Revised 12 min ago")).toBeVisible();
    expect(container.querySelector(".cph-metro-progress")).not.toBeNull();
    expect(screen.getByText("Empiricism")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Read note" }));
    await user.click(screen.getByRole("button", { name: "Open full inquiry" }));
    expect(onOpenInquiry).toHaveBeenCalledTimes(1);
  });
  it("lets a custom folio override the CASE index label", () => {
    const { rerender } = render(<CphCard {...props} index={2} folio="Draft 04" />);
    expect(screen.getByText("Draft 04")).toBeVisible();
    expect(screen.queryByText("CASE 03")).toBeNull();
    rerender(<CphCard {...props} index={2} />);
    expect(screen.getByText("CASE 03")).toBeVisible();
    rerender(<CphCard {...props} />);
    expect(screen.queryByText(/CASE/)).toBeNull();
  });

  it("animates the stage progress track inside cards", () => {
    const { container } = render(<CphCard {...props} stages={["done", "progress", "todo"]} />);
    expect(container.querySelector(".cph-metro-progress--animated")).not.toBeNull();
  });

  it("supports controlled expansion", async () => {
    const user = userEvent.setup();
    const onExpandedChange = vi.fn();
    const { rerender } = render(
      <CphCard {...props} expanded={false} onExpandedChange={onExpandedChange} />,
    );
    await user.click(screen.getByRole("button", { name: "Read note" }));
    expect(onExpandedChange).toHaveBeenCalledWith(true);
    expect(screen.queryByText("Corpus supports comparison.")).toBeNull();
    rerender(<CphCard {...props} expanded onExpandedChange={onExpandedChange} />);
    expect(screen.getByText("Corpus supports comparison.")).toBeVisible();
    expect(screen.getByRole("button", { name: "Close note" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  it("uses the default copy strings", () => {
    render(<CphCard {...props} updated="12 min ago" onOpenInquiry={vi.fn()} />);
    expect(screen.getByText("Ada Mercer · 128 indexed sources")).toBeVisible();
    expect(screen.getByText("Revised 12 min ago")).toBeVisible();
  });

  it("overrides the heading meta separator", () => {
    render(<CphCard {...props} metaSeparator=" | " sourcesSuffix="scholar reports" />);
    expect(screen.getByText("Ada Mercer | 128 scholar reports")).toBeVisible();
  });

  it("overrides the sources suffix, revision prefix and open-inquiry label", async () => {
    const user = userEvent.setup();
    const onOpenInquiry = vi.fn();
    render(
      <CphCard
        {...props}
        updated="12 min ago"
        sourcesSuffix="scholar reports"
        revisedLabel="Last revised"
        openInquiryLabel="Open full dossier"
        onOpenInquiry={onOpenInquiry}
      />,
    );
    expect(screen.getByText("Ada Mercer · 128 scholar reports")).toBeVisible();
    expect(screen.getByText("Last revised 12 min ago")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Read note" }));
    expect(screen.getByText("Research note")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Open full dossier" }));
    expect(onOpenInquiry).toHaveBeenCalledTimes(1);
  });

  it("overrides the note eyebrow", () => {
    render(<CphCard {...props} defaultExpanded noteEyebrow="Research notes" />);
    expect(screen.getByText("Research notes")).toBeVisible();
    expect(screen.queryByText("Research note")).toBeNull();
  });

  it("overrides the action label with a string", () => {
    render(<CphCard {...props} actionLabel="Review note" />);
    expect(screen.getByRole("button", { name: "Review note" })).toBeVisible();
    expect(screen.queryByRole("button", { name: "Read note" })).toBeNull();
  });

  it("supports a state-dependent actionLabel function", async () => {
    const user = userEvent.setup();
    render(
      <CphCard {...props} actionLabel={(expanded) => (expanded ? "Hide note" : "Read note")} />,
    );
    expect(screen.getByRole("button", { name: "Read note" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Read note" }));
    expect(screen.getByRole("button", { name: "Hide note" })).toBeVisible();
  });

  it("supports a single ReactNode actionLabel", () => {
    render(<CphCard {...props} actionLabel={<span>Review note</span>} />);
    expect(screen.getByText("Review note")).toBeVisible();
    expect(screen.getByRole("button", { name: "Review note" })).not.toHaveAttribute("aria-label");
  });
});
