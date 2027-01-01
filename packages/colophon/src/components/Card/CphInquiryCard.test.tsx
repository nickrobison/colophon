import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CphProvider } from "../../theme/CphProvider";
import { CphInquiryCard } from "./CphInquiryCard";
const props = {
  id: "KPL-041",
  title: "The observable roots of civic order",
  owner: "Ada Mercer",
  sources: 128,
  stageLabel: "Synthesis",
  note: "Corpus supports comparison.",
  concepts: ["Empiricism"],
};
describe("CphInquiryCard", () => {
  it("expands research note on toggle", async () => {
    const user = userEvent.setup();
    render(
      <CphProvider>
        <CphInquiryCard {...props} />
      </CphProvider>,
    );
    expect(screen.queryByText("Corpus supports comparison.")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Read note" }));
    expect(screen.getByText("Corpus supports comparison.")).toBeVisible();
  });
  it("starts expanded from defaultExpanded", () => {
    render(<CphInquiryCard {...props} defaultExpanded />);
    expect(screen.getByText("Corpus supports comparison.")).toBeVisible();
    expect(screen.getByRole("button", { name: "Close note" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });
  it("reports expansion changes through onExpandedChange in uncontrolled mode", async () => {
    const user = userEvent.setup();
    const onExpandedChange = vi.fn();
    render(<CphInquiryCard {...props} onExpandedChange={onExpandedChange} />);
    await user.click(screen.getByRole("button", { name: "Read note" }));
    expect(onExpandedChange).toHaveBeenCalledWith(true);
    expect(screen.getByText("Corpus supports comparison.")).toBeVisible();
  });
  it("marks featured card", () => {
    render(<CphInquiryCard {...props} featured />);
    expect(document.querySelector(".cph-card--featured")).not.toBeNull();
  });
  it("merges a custom className onto the card root", () => {
    const { container } = render(
      <CphInquiryCard {...props} featured className="demo-inquiry-card--featured" />,
    );
    expect(container.querySelector(".cph-card")).toHaveClass(
      "cph-card--featured",
      "demo-inquiry-card--featured",
    );
  });
  it("renders CASE folio, id, stage progress, updated, concepts and note action", async () => {
    const user = userEvent.setup();
    const onOpenInquiry = vi.fn();
    const { container } = render(
      <CphInquiryCard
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
    const { rerender } = render(<CphInquiryCard {...props} index={2} folio="Draft 04" />);
    expect(screen.getByText("Draft 04")).toBeVisible();
    expect(screen.queryByText("CASE 03")).toBeNull();
    rerender(<CphInquiryCard {...props} index={2} />);
    expect(screen.getByText("CASE 03")).toBeVisible();
    rerender(<CphInquiryCard {...props} />);
    expect(screen.queryByText(/CASE/)).toBeNull();
  });

  it("animates the stage progress track inside cards", () => {
    const { container } = render(
      <CphInquiryCard {...props} stages={["done", "progress", "todo"]} />,
    );
    expect(container.querySelector(".cph-metro-progress--animated")).not.toBeNull();
  });

  it("supports controlled expansion", async () => {
    const user = userEvent.setup();
    const onExpandedChange = vi.fn();
    const { rerender } = render(
      <CphInquiryCard {...props} expanded={false} onExpandedChange={onExpandedChange} />,
    );
    await user.click(screen.getByRole("button", { name: "Read note" }));
    expect(onExpandedChange).toHaveBeenCalledWith(true);
    expect(screen.queryByText("Corpus supports comparison.")).toBeNull();
    rerender(<CphInquiryCard {...props} expanded onExpandedChange={onExpandedChange} />);
    expect(screen.getByText("Corpus supports comparison.")).toBeVisible();
    expect(screen.getByRole("button", { name: "Close note" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  it("uses the default copy strings", () => {
    render(<CphInquiryCard {...props} updated="12 min ago" onOpenInquiry={vi.fn()} />);
    expect(screen.getByText("Ada Mercer · 128 indexed sources")).toBeVisible();
    expect(screen.getByText("Revised 12 min ago")).toBeVisible();
  });

  it("overrides the heading meta separator", () => {
    render(<CphInquiryCard {...props} metaSeparator=" | " sourcesSuffix="scholar reports" />);
    expect(screen.getByText("Ada Mercer | 128 scholar reports")).toBeVisible();
  });

  it("overrides the sources suffix, revision prefix and open-inquiry label", async () => {
    const user = userEvent.setup();
    const onOpenInquiry = vi.fn();
    render(
      <CphInquiryCard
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
    render(<CphInquiryCard {...props} defaultExpanded noteEyebrow="Research notes" />);
    expect(screen.getByText("Research notes")).toBeVisible();
    expect(screen.queryByText("Research note")).toBeNull();
  });

  it("overrides the action label with a string", () => {
    render(<CphInquiryCard {...props} actionLabel="Review note" />);
    expect(screen.getByRole("button", { name: "Review note" })).toBeVisible();
    expect(screen.queryByRole("button", { name: "Read note" })).toBeNull();
  });

  it("supports a state-dependent actionLabel function", async () => {
    const user = userEvent.setup();
    render(
      <CphInquiryCard
        {...props}
        actionLabel={(expanded) => (expanded ? "Hide note" : "Read note")}
      />,
    );
    expect(screen.getByRole("button", { name: "Read note" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Read note" }));
    expect(screen.getByRole("button", { name: "Hide note" })).toBeVisible();
  });

  it("supports a single ReactNode actionLabel", () => {
    render(<CphInquiryCard {...props} actionLabel={<span>Review note</span>} />);
    expect(screen.getByText("Review note")).toBeVisible();
    expect(screen.getByRole("button", { name: "Review note" })).not.toHaveAttribute("aria-label");
  });

  it("resolves stage tone for Complete, Synthesis and other stages", () => {
    const { rerender } = render(<CphInquiryCard {...props} stageLabel="Complete" />);
    expect(screen.getByText("Complete")).toHaveAttribute("data-tone", "sage");
    rerender(<CphInquiryCard {...props} stageLabel="Synthesis" />);
    expect(screen.getByText("Synthesis")).toHaveAttribute("data-tone", "orange");
    rerender(<CphInquiryCard {...props} stageLabel="Review" />);
    expect(screen.getByText("Review")).toHaveAttribute("data-tone", "neutral");
  });

  it("keeps the default card root free of modifier classes", () => {
    const { container } = render(<CphInquiryCard {...props} />);
    expect(container.querySelector(".cph-card")).not.toBeNull();
    expect(container.querySelector(".cph-card")?.className).toBe("cph-card");
  });

  it("renders a folio span only when a folio or index is provided", () => {
    const { container } = render(<CphInquiryCard {...props} />);
    expect(container.querySelectorAll(".cph-card__folio > span").length).toBe(1);
    const { container: indexed } = render(<CphInquiryCard {...props} index={0} />);
    expect(indexed.querySelectorAll(".cph-card__folio > span").length).toBe(2);
  });

  it("omits the revision line when updated is not provided", () => {
    render(<CphInquiryCard {...props} />);
    expect(screen.queryByText(/Revised/)).toBeNull();
  });

  it("omits the open inquiry action when onOpenInquiry is not provided", () => {
    render(<CphInquiryCard {...props} defaultExpanded />);
    expect(screen.queryByRole("button", { name: "Open full inquiry" })).toBeNull();
  });

  it("applies toggle classes based on expanded state", async () => {
    const user = userEvent.setup();
    render(<CphInquiryCard {...props} />);
    const collapsed = screen.getByRole("button", { name: "Read note" });
    expect(collapsed).toHaveClass("cph-card__toggle");
    expect(collapsed).not.toHaveClass("cph-card__toggle--open");
    expect(collapsed).not.toHaveClass("Stryker");
    await user.click(collapsed);
    const expanded = screen.getByRole("button", { name: "Close note" });
    expect(expanded).toHaveClass("cph-card__toggle--open");
  });

  it("sets aria-label from the default action label", () => {
    render(<CphInquiryCard {...props} />);
    expect(screen.getByRole("button", { name: "Read note" })).toHaveAttribute(
      "aria-label",
      "Read note",
    );
  });

  it("sets aria-label for a string action label", () => {
    render(<CphInquiryCard {...props} actionLabel="Review note" />);
    expect(screen.getByRole("button", { name: "Review note" })).toHaveAttribute(
      "aria-label",
      "Review note",
    );
  });
});
