import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CphEvidenceLedger } from "./CphEvidenceLedger";

const items = [
  {
    id: "newton",
    year: "1687",
    title: "Principia Mathematica",
    meta: "Isaac Newton · Primary text",
    tag: "FOUNDATIONAL",
    tagTone: "orange" as const,
  },
  {
    id: "kant",
    year: "1781",
    title: "Critique of Pure Reason",
    meta: "Immanuel Kant · Primary text",
    tag: "REVIEWED",
  },
  { id: "hume", year: "1739", title: "A Treatise of Human Nature" },
];

describe("CphEvidenceLedger", () => {
  it("renders evidence entries with years, titles, meta, tags and tones", () => {
    const { container } = render(<CphEvidenceLedger items={items} ariaLabel="Evidence ledger" />);

    expect(screen.getByRole("list", { name: "Evidence ledger" })).toBeVisible();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByText("1687")).toBeVisible();
    expect(screen.getByText("Isaac Newton · Primary text")).toBeVisible();
    expect(screen.getByText("FOUNDATIONAL")).toHaveAttribute("data-tone", "orange");
    expect(container.querySelector(".cph-evidence-ledger__row--without-tag")).not.toBeNull();
  });

  it("renders an empty message when no items are supplied", () => {
    render(<CphEvidenceLedger items={[]} emptyMessage="Nothing connected yet." />);
    expect(screen.getByText("Nothing connected yet.")).toBeVisible();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("merges a custom className", () => {
    const { container } = render(<CphEvidenceLedger items={items} className="mt-4" />);
    expect(container.firstElementChild?.classList.contains("cph-evidence-ledger")).toBe(true);
    expect(container.firstElementChild?.classList.contains("mt-4")).toBe(true);
  });
  it("renders the default empty message when none is provided", () => {
    render(<CphEvidenceLedger items={[]} />);
    expect(screen.getByText("No recently connected evidence.")).toBeVisible();
  });

  it("merges a custom className on the root", () => {
    const { container } = render(<CphEvidenceLedger items={[]} className="mt-4" />);
    expect(container.firstElementChild).toHaveAttribute("class", "cph-evidence-ledger mt-4");
  });

  it("uses the default root class without a custom className", () => {
    const { container } = render(<CphEvidenceLedger items={items} />);
    expect(container.firstElementChild).toHaveAttribute("class", "cph-evidence-ledger");
  });

  it("does not set aria-label when none is provided", () => {
    const { container } = render(<CphEvidenceLedger items={items} />);
    const list = container.querySelector("ul");
    expect(list).not.toHaveAttribute("aria-label");
  });

  it("applies the base row class to tagged entries", () => {
    const { container } = render(<CphEvidenceLedger items={items} />);
    const taggedRow = container.querySelectorAll("li")[0];
    expect(taggedRow).toHaveClass("cph-evidence-ledger__row");
    expect(taggedRow).not.toHaveClass("cph-evidence-ledger__row--without-tag");
  });

  it("renders meta only when provided", () => {
    const { container } = render(<CphEvidenceLedger items={items} />);
    expect(container.querySelectorAll(".cph-evidence-ledger__meta")).toHaveLength(2);
  });

  it("renders a tag badge for tagged entries", () => {
    render(<CphEvidenceLedger items={items} />);
    expect(screen.getByText("REVIEWED")).toBeInTheDocument();
  });
});
