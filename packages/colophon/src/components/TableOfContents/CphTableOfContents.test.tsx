import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CphTableOfContents } from "./CphTableOfContents";

const items = [
  { id: "field-anatomy", label: "01 · Field anatomy" },
  { id: "field-states", label: "02 · States" },
];

describe("CphTableOfContents", () => {
  it("renders an accessible nav with anchor links and default heading", () => {
    render(<CphTableOfContents items={items} />);

    expect(screen.getByRole("navigation", { name: "On this page" })).toBeVisible();
    expect(screen.getByText("On this page")).toBeVisible();
    expect(screen.getByRole("link", { name: "01 · Field anatomy" })).toHaveAttribute(
      "href",
      "#field-anatomy",
    );
    expect(screen.getByRole("link", { name: "02 · States" })).toHaveAttribute(
      "href",
      "#field-states",
    );
  });

  it("supports custom heading and aria label, and can hide the heading", () => {
    const { rerender, container } = render(
      <CphTableOfContents items={items} heading="Contents" ariaLabel="Page sections" />,
    );
    expect(screen.getByRole("navigation", { name: "Page sections" })).toBeVisible();
    expect(screen.getByText("Contents")).toBeVisible();

    rerender(<CphTableOfContents items={items} heading={null} />);
    expect(container.querySelector(".cph-toc__heading")).toBeNull();
  });

  it("merges a custom className", () => {
    const { container } = render(<CphTableOfContents items={items} className="mt-4" />);
    expect(container.firstElementChild?.classList.contains("cph-toc")).toBe(true);
    expect(container.firstElementChild?.classList.contains("mt-4")).toBe(true);
  });
});
