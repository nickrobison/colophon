import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CphProvider } from "../../theme/CphProvider";
import { CphPageHeading } from "./CphPageHeading";

describe("CphPageHeading", () => {
  it("renders eyebrow, title, description and actions", () => {
    render(
      <CphPageHeading
        eyebrow="Research intelligence / 04 June 2025"
        title="The shape of your knowledge."
        description="Trace ideas, people, and evidence."
        actions={<button type="button">30 days</button>}
      />,
    );

    expect(screen.getByText("Research intelligence / 04 June 2025")).toBeVisible();
    expect(
      screen.getByRole("heading", { level: 1, name: "The shape of your knowledge." }),
    ).toBeVisible();
    expect(screen.getByText("Trace ideas, people, and evidence.")).toBeVisible();
    expect(screen.getByRole("button", { name: "30 days" })).toBeVisible();
  });

  it("omits the description outside comfortable density", () => {
    const { rerender } = render(
      <CphProvider defaultDensity="compact">
        <CphPageHeading title="Title" description="Supporting prose." />
      </CphProvider>,
    );
    expect(screen.queryByText("Supporting prose.")).toBeNull();
    rerender(
      <CphProvider defaultDensity="dense">
        <CphPageHeading title="Title" description="Supporting prose." />
      </CphProvider>,
    );
    expect(screen.queryByText("Supporting prose.")).toBeNull();
  });

  it("renders without the optional eyebrow, description and actions", () => {
    render(<CphPageHeading title="A closer reading." />);

    expect(screen.getByRole("heading", { level: 1, name: "A closer reading." })).toBeVisible();
    expect(document.querySelector(".cph-page-heading__actions")).toBeNull();
    expect(document.querySelector(".cph-page-heading__description")).toBeNull();
  });

  it("renders the title at the requested heading level", () => {
    render(<CphPageHeading level={2} title="Anatomy of a field" />);

    expect(screen.getByRole("heading", { level: 2, name: "Anatomy of a field" })).toBeVisible();
  });

  it('adds the hero size modifier when size="hero"', () => {
    const { container } = render(<CphPageHeading title="Title" size="hero" />);
    expect(container.firstElementChild?.classList.contains("cph-page-heading--hero")).toBe(true);
  });

  it("omits the hero size modifier by default", () => {
    const { container } = render(<CphPageHeading title="Title" />);
    expect(container.firstElementChild?.classList.contains("cph-page-heading--hero")).toBe(false);
  });

  it("merges a custom className", () => {
    const { container } = render(<CphPageHeading title="Title" className="mt-4" />);
    expect(container.firstElementChild?.classList.contains("cph-page-heading")).toBe(true);
    expect(container.firstElementChild?.classList.contains("mt-4")).toBe(true);
  });
});
