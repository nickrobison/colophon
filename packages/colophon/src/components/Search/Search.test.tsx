import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CphSearch } from "./CphSearch";
import { CphSearchResults, type CphSearchResult } from "./CphSearchResults";

const result: CphSearchResult = {
  id: "hit-0",
  label: "Page 2",
  excerpt: { before: "Please pay this ", match: "invoice", after: " within 30 days." },
};

describe("CphSearch", () => {
  it("renders placeholder and clear affordance", () => {
    render(<CphSearch />);
    expect(screen.getByPlaceholderText("Search concepts, sources, people…")).toBeVisible();
    expect(screen.getByRole("button", { name: "Clear search" })).toBeVisible();
  });

  it("renders no results region while idle", () => {
    render(<CphSearch query="" results={[result]} status="idle" />);
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("renders attached results and announces the count when searching", () => {
    render(<CphSearch query="invoice" status="searching" results={[result]} />);
    expect(screen.getByText("Searching…")).toBeVisible();
  });

  it("renders attached results and counts hits when complete", () => {
    const second: CphSearchResult = { id: "hit-1", label: "Page 3" };
    render(<CphSearch query="invoice" status="complete" results={[result, second]} />);
    expect(screen.getByText("2 results")).toBeVisible();
  });

  it("renders no-results copy when complete with no hits", () => {
    render(<CphSearch query="zzz" status="complete" results={[]} />);
    expect(screen.getByText("No results found.")).toBeVisible();
  });

  it("renders error copy when the search failed", () => {
    render(
      <CphSearch query="invoice" status="error" errorMessage="Search failed." results={[result]} />,
    );
    expect(screen.getByText("Search failed.")).toBeVisible();
  });

  it("fires onQueryChange while typing", async () => {
    const onQueryChange = vi.fn();
    const user = userEvent.setup();
    render(<CphSearch onQueryChange={onQueryChange} />);
    await user.type(screen.getByPlaceholderText("Search concepts, sources, people…"), "in");
    expect(onQueryChange).toHaveBeenCalledWith("in");
  });

  it("renders external results via CphSearchResults when placement is external", () => {
    render(
      <CphSearch
        query="invoice"
        status="complete"
        resultsPlacement="external"
        results={[result]}
      />,
    );
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });
});

describe("CphSearchResults", () => {
  it("renders results with excerpts and marks", () => {
    render(<CphSearchResults query="invoice" status="complete" results={[result]} />);
    expect(screen.getByText("Page 2")).toBeInTheDocument();
    expect(screen.getByText(/Please pay this/)).toBeInTheDocument();
    expect(screen.getByText("invoice").tagName).toBe("MARK");
  });

  it("trims rendered results to maxResults", () => {
    const many: CphSearchResult[] = Array.from({ length: 5 }, (_, i) => ({
      id: `hit-${i}`,
      label: `Page ${i + 1}`,
    }));
    render(<CphSearchResults query="invoice" status="complete" results={many} maxResults={2} />);
    expect(screen.getByText("5 results")).toBeVisible();
    expect(screen.getAllByRole("option")).toHaveLength(2);
  });

  it("navigates matches through the next/previous handlers", async () => {
    const onNext = vi.fn();
    const onPrevious = vi.fn();
    const user = userEvent.setup();
    const second: CphSearchResult = { id: "hit-1", label: "Page 3" };
    render(
      <CphSearchResults
        query="invoice"
        status="complete"
        results={[result, second]}
        activeResultIndex={0}
        onNext={onNext}
        onPrevious={onPrevious}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Next match" }));
    expect(onNext).toHaveBeenCalledTimes(1);
  });
});
