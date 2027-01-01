import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CphProvider } from "../../theme/CphProvider";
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

  it("omits metadata in dense density", () => {
    render(
      <CphProvider defaultDensity="dense">
        <CphEvidenceLedger items={items} />
      </CphProvider>,
    );
    expect(screen.queryByText("Isaac Newton · Primary text")).toBeNull();
    expect(screen.getByText("Principia Mathematica")).toBeVisible();
    expect(screen.getByText("FOUNDATIONAL")).toBeVisible();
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
});
