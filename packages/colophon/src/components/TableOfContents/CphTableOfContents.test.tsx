import { fireEvent, render, screen } from "@testing-library/react";
import type { MouseEvent } from "react";
import { describe, expect, it, vi } from "vitest";

import { CphTableOfContents, type CphTableOfContentsItem } from "./CphTableOfContents";

const items = [
  { id: "field-anatomy", label: "01 · Field anatomy" },
  { id: "field-states", label: "02 · States" },
];

type TocOnSelect = (event: MouseEvent<HTMLAnchorElement>, item: CphTableOfContentsItem) => void;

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

  it("calls onSelect with the click event and item when provided", () => {
    const onSelect = vi.fn<TocOnSelect>((event) => {
      event.preventDefault();
    });
    render(<CphTableOfContents items={items} onSelect={onSelect} />);

    fireEvent.click(screen.getByRole("link", { name: "01 · Field anatomy" }));

    expect(onSelect).toHaveBeenCalledTimes(1);
    const [event, item] = onSelect.mock.calls[0]!;
    expect(item).toEqual({ id: "field-anatomy", label: "01 · Field anatomy" });
    expect(event.defaultPrevented).toBe(true);
    expect(screen.getByRole("link", { name: "01 · Field anatomy" })).toHaveAttribute(
      "href",
      "#field-anatomy",
    );
  });

  it("does not call onSelect when none is provided", () => {
    const onSelect = vi.fn<TocOnSelect>();
    const view = render(<CphTableOfContents items={items} onSelect={onSelect} />);
    const link = screen.getByRole("link", { name: "01 · Field anatomy" });

    fireEvent.click(link);
    expect(onSelect).toHaveBeenCalledTimes(1);

    view.rerender(<CphTableOfContents items={items} />);
    fireEvent.click(link);
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(link).toHaveAttribute("href", "#field-anatomy");
  });

  it("uses an empty default className", () => {
    const { container } = render(<CphTableOfContents items={items} />);
    expect(container.firstElementChild?.className).toBe("cph-toc");
  });
});
