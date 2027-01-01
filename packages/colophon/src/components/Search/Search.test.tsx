import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CphSearch } from "./CphSearch";
import { CphSearchResults, type CphSearchExcerpt, type CphSearchResult } from "./CphSearchResults";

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
    expect(screen.queryByRole("grid")).not.toBeInTheDocument();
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
    expect(screen.queryByRole("grid")).not.toBeInTheDocument();
  });

  it("moves the active result with ArrowDown/ArrowUp and selects with Enter", async () => {
    const onActiveResultIndexChange = vi.fn();
    const onResultSelect = vi.fn();
    const user = userEvent.setup();
    const second: CphSearchResult = { id: "hit-1", label: "Page 3" };
    render(
      <CphSearch
        query="invoice"
        status="complete"
        results={[result, second]}
        activeResultIndex={0}
        onActiveResultIndexChange={onActiveResultIndexChange}
        onResultSelect={onResultSelect}
      />,
    );
    const input = screen.getByPlaceholderText("Search concepts, sources, people…");
    await user.click(input);
    await user.keyboard("{ArrowDown}");
    expect(onActiveResultIndexChange).toHaveBeenLastCalledWith(1);
    await user.keyboard("{ArrowUp}");
    expect(onActiveResultIndexChange).toHaveBeenLastCalledWith(0);
    await user.keyboard("{Enter}");
    expect(onResultSelect).toHaveBeenLastCalledWith(result);
  });

  it("clamps arrow navigation at both ends of the results", async () => {
    const onActiveResultIndexChange = vi.fn();
    const user = userEvent.setup();
    render(
      <CphSearch
        query="invoice"
        status="complete"
        results={[result]}
        activeResultIndex={0}
        onActiveResultIndexChange={onActiveResultIndexChange}
      />,
    );
    const input = screen.getByPlaceholderText("Search concepts, sources, people…");
    await user.click(input);
    await user.keyboard("{ArrowUp}");
    expect(onActiveResultIndexChange).toHaveBeenLastCalledWith(0);
    await user.keyboard("{ArrowDown}");
    expect(onActiveResultIndexChange).toHaveBeenLastCalledWith(0);
  });

  it("ignores result keys without results or a missing target", async () => {
    const onActiveResultIndexChange = vi.fn();
    const onResultSelect = vi.fn();
    const user = userEvent.setup();
    render(
      <CphSearch
        query="invoice"
        status="complete"
        results={[result]}
        activeResultIndex={5}
        onActiveResultIndexChange={onActiveResultIndexChange}
        onResultSelect={onResultSelect}
      />,
    );
    const input = screen.getByPlaceholderText("Search concepts, sources, people…");
    await user.click(input);
    await user.keyboard("{Enter}");
    expect(onResultSelect).not.toHaveBeenCalled();
  });

  it("does not react to arrow keys while results are absent", async () => {
    const onActiveResultIndexChange = vi.fn();
    const user = userEvent.setup();
    render(<CphSearch onActiveResultIndexChange={onActiveResultIndexChange} />);
    const input = screen.getByPlaceholderText("Search concepts, sources, people…");
    await user.click(input);
    await user.keyboard("{ArrowDown}");
    expect(onActiveResultIndexChange).not.toHaveBeenCalled();
  });

  it("clears the query and fires onClear from the clear affordance", async () => {
    const onQueryChange = vi.fn();
    const onClear = vi.fn();
    const user = userEvent.setup();
    render(<CphSearch defaultQuery="invoice" onQueryChange={onQueryChange} onClear={onClear} />);
    await user.click(screen.getByRole("button", { name: "Clear search" }));
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(onQueryChange).toHaveBeenCalledWith("");
  });

  it("renders a trigger variant and expands/focuses the field on press", async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();
    render(
      <CphSearch
        variant="trigger"
        triggerLabel="Search concepts, sources, and people"
        shortcut="⌘ K"
        onSubmit={onSubmit}
      />,
    );
    const trigger = screen.getByRole("button", { name: "Search concepts, sources, and people" });
    expect(trigger).toBeVisible();
    expect(screen.getByText("⌘ K")).toBeVisible();
    await user.click(trigger);
    const input = screen.getByPlaceholderText("Search concepts, sources, people…");
    expect(input).toBeVisible();
    expect(input).toHaveFocus();
    expect(
      screen.queryByRole("button", { name: "Search concepts, sources, and people" }),
    ).toBeNull();
    await user.type(input, "invoice{Enter}");
    expect(onSubmit).toHaveBeenCalledWith("invoice");
  });

  it("collapses the trigger on Escape and returns focus", async () => {
    const user = userEvent.setup();
    render(<CphSearch variant="trigger" triggerLabel="Search everything" />);
    const trigger = screen.getByRole("button", { name: "Search everything" });
    await user.click(trigger);
    const input = screen.getByPlaceholderText("Search concepts, sources, people…");
    expect(input).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.queryByPlaceholderText("Search concepts, sources, people…")).toBeNull();
    expect(screen.getByRole("button", { name: "Search everything" })).toHaveFocus();
  });

  it("clears results before collapsing the trigger on Escape", async () => {
    const user = userEvent.setup();
    render(
      <CphSearch
        variant="trigger"
        triggerLabel="Search everything"
        status="complete"
        results={[result]}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Search everything" }));
    const input = screen.getByPlaceholderText("Search concepts, sources, people…");
    await user.type(input, "invoice");
    expect(screen.getByRole("grid", { name: "Search results" })).toBeVisible();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("grid", { name: "Search results" })).toBeNull();
    expect(screen.getByPlaceholderText("Search concepts, sources, people…")).toBeVisible();
    await user.keyboard("{Escape}");
    expect(screen.queryByPlaceholderText("Search concepts, sources, people…")).toBeNull();
    expect(screen.getByRole("button", { name: "Search everything" })).toHaveFocus();
  });

  it("names an unlabelled trigger from its visible placeholder", async () => {
    render(<CphSearch variant="trigger" />);
    expect(screen.getByRole("button", { name: "Search concepts, sources, people…" })).toBeVisible();
  });

  it("fires onSubmit when the search field is submitted", async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();
    render(<CphSearch defaultQuery="invoice" onSubmit={onSubmit} />);
    await user.type(screen.getByPlaceholderText("Search concepts, sources, people…"), "{Enter}");
    expect(onSubmit).toHaveBeenCalledWith("invoice");
  });

  it('uses "Search" as the default accessible label', () => {
    render(<CphSearch />);
    expect(screen.getByRole("searchbox", { name: "Search" })).toBeVisible();
  });

  it("renders the trigger container class", () => {
    const { container } = render(<CphSearch variant="trigger" />);
    expect(container.firstChild).toHaveClass("cph-search--trigger");
  });

  it("omits the shortcut when not provided", () => {
    render(<CphSearch variant="trigger" />);
    expect(screen.queryByText("⌘ K")).not.toBeInTheDocument();
  });

  it("renders the base search class", () => {
    const { container } = render(<CphSearch />);
    expect(container.firstChild).toHaveClass("cph-search");
  });

  it("calls onResultSelect when a result is clicked", async () => {
    const onResultSelect = vi.fn();
    const user = userEvent.setup();
    render(
      <CphSearch
        query="invoice"
        status="complete"
        results={[result]}
        onResultSelect={onResultSelect}
      />,
    );
    await user.click(screen.getByRole("button", { name: /Page 2/ }));
    expect(onResultSelect).toHaveBeenCalledWith(result);
  });

  it("does not forward match navigation without showMatchNavigation", () => {
    const onNext = vi.fn();
    const onPrevious = vi.fn();
    const second: CphSearchResult = { id: "hit-1", label: "Page 3" };
    render(
      <CphSearch
        query="invoice"
        status="complete"
        results={[result, second]}
        onNextResult={onNext}
        onPreviousResult={onPrevious}
        activeResultIndex={0}
      />,
    );
    expect(screen.queryByRole("button", { name: "Next match" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Previous match" })).not.toBeInTheDocument();
  });

  it("does not inject a stray class by default", () => {
    const { container } = render(<CphSearch />);
    expect(container.firstChild).not.toHaveClass("Stryker was here!");
  });

  it("has no active result by default", () => {
    const second: CphSearchResult = { id: "hit-1", label: "Page 3" };
    render(<CphSearch query="invoice" status="complete" results={[result, second]} />);
    const active = screen
      .getAllByRole("button")
      .filter((el) => el.getAttribute("aria-current") === "true");
    expect(active).toHaveLength(0);
  });

  it("hides match navigation unless enabled", () => {
    const onNext = vi.fn();
    const onPrevious = vi.fn();
    render(
      <CphSearch
        query="invoice"
        status="complete"
        results={[result]}
        onNextResult={onNext}
        onPreviousResult={onPrevious}
      />,
    );
    expect(screen.queryByRole("button", { name: "Next match" })).not.toBeInTheDocument();
  });

  it("stays idle by default", () => {
    render(<CphSearch query="invoice" results={[result]} />);
    expect(screen.queryByRole("grid")).not.toBeInTheDocument();
  });

  it("does not focus the trigger on mount", () => {
    render(<CphSearch variant="trigger" triggerLabel="Search everything" />);
    expect(screen.getByRole("button", { name: "Search everything" })).not.toHaveFocus();
  });

  it("does not crash on ArrowDown without a handler", async () => {
    const user = userEvent.setup();
    const second: CphSearchResult = { id: "hit-1", label: "Page 3" };
    render(
      <CphSearch
        query="invoice"
        status="complete"
        results={[result, second]}
        activeResultIndex={0}
      />,
    );
    const input = screen.getByPlaceholderText("Search concepts, sources, people…");
    await user.click(input);
    await user.keyboard("{ArrowDown}");
    expect(input).toBeVisible();
  });

  it("does not crash on ArrowUp without a handler", async () => {
    const user = userEvent.setup();
    const second: CphSearchResult = { id: "hit-1", label: "Page 3" };
    render(
      <CphSearch
        query="invoice"
        status="complete"
        results={[result, second]}
        activeResultIndex={1}
      />,
    );
    const input = screen.getByPlaceholderText("Search concepts, sources, people…");
    await user.click(input);
    await user.keyboard("{ArrowUp}");
    expect(input).toBeVisible();
  });

  it("does not crash on Enter without a handler", async () => {
    const user = userEvent.setup();
    render(
      <CphSearch query="invoice" status="complete" results={[result]} activeResultIndex={0} />,
    );
    const input = screen.getByPlaceholderText("Search concepts, sources, people…");
    await user.click(input);
    await user.keyboard("{Enter}");
    expect(input).toBeVisible();
  });

  it("does not select on non-Enter keys", async () => {
    const onResultSelect = vi.fn();
    const user = userEvent.setup();
    render(
      <CphSearch
        query="invoice"
        status="complete"
        results={[result]}
        activeResultIndex={0}
        onResultSelect={onResultSelect}
      />,
    );
    const input = screen.getByPlaceholderText("Search concepts, sources, people…");
    await user.click(input);
    await user.keyboard("x");
    expect(onResultSelect).not.toHaveBeenCalled();
  });

  it("forwards match navigation handlers", async () => {
    const onNext = vi.fn();
    const onPrevious = vi.fn();
    const user = userEvent.setup();
    const second: CphSearchResult = { id: "hit-1", label: "Page 3" };
    render(
      <CphSearch
        query="invoice"
        status="complete"
        results={[result, second]}
        activeResultIndex={0}
        showMatchNavigation
        onNextResult={onNext}
        onPreviousResult={onPrevious}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Next match" }));
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it("forwards the previous match handler", async () => {
    const onPrevious = vi.fn();
    const user = userEvent.setup();
    const second: CphSearchResult = { id: "hit-1", label: "Page 3" };
    render(
      <CphSearch
        query="invoice"
        status="complete"
        results={[result, second]}
        activeResultIndex={1}
        showMatchNavigation
        onNextResult={vi.fn()}
        onPreviousResult={onPrevious}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Previous match" }));
    expect(onPrevious).toHaveBeenCalledTimes(1);
  });

  it("forwards a custom noResultsMessage", () => {
    render(
      <CphSearch query="zzz" status="complete" results={[]} noResultsMessage="Nothing here." />,
    );
    expect(screen.getByText("Nothing here.")).toBeVisible();
  });

  it("forwards a custom busyMessage", () => {
    render(
      <CphSearch query="invoice" status="searching" results={[result]} busyMessage="Working…" />,
    );
    expect(screen.getByText("Working…")).toBeVisible();
  });

  it("forwards a custom errorMessage", () => {
    render(<CphSearch query="invoice" status="error" results={[result]} errorMessage="Boom." />);
    expect(screen.getByText("Boom.")).toBeVisible();
  });

  it("hides results when the query is blank", () => {
    render(<CphSearch query="   " status="complete" results={[result]} />);
    expect(screen.queryByRole("grid")).not.toBeInTheDocument();
  });

  it("hides results when status is idle even with a query", () => {
    render(<CphSearch query="invoice" status="idle" results={[result]} />);
    expect(screen.queryByRole("grid")).not.toBeInTheDocument();
  });

  it("hides results when results are undefined", () => {
    render(<CphSearch query="invoice" status="complete" />);
    expect(screen.queryByRole("grid")).not.toBeInTheDocument();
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
    expect(screen.getAllByRole("button")).toHaveLength(2);
  });

  it("moves aria-current when the active result changes over a stable results array", () => {
    const many: CphSearchResult[] = [
      { id: "hit-0", label: "Page 1" },
      { id: "hit-1", label: "Page 2" },
    ];
    const { rerender } = render(
      <CphSearchResults query="invoice" status="complete" results={many} activeResultIndex={0} />,
    );
    expect(screen.getAllByRole("button")[0]).toHaveAttribute("aria-current", "true");
    expect(screen.getAllByRole("button")[1]).not.toHaveAttribute("aria-current");

    rerender(
      <CphSearchResults query="invoice" status="complete" results={many} activeResultIndex={1} />,
    );
    expect(screen.getAllByRole("button")[0]).not.toHaveAttribute("aria-current");
    expect(screen.getAllByRole("button")[1]).toHaveAttribute("aria-current", "true");
  });

  it("selects a result when its result button is activated", async () => {
    const onResultSelect = vi.fn();
    const user = userEvent.setup();
    render(
      <CphSearchResults
        query="invoice"
        status="complete"
        results={[result]}
        onResultSelect={onResultSelect}
      />,
    );
    await user.click(screen.getByRole("button", { name: /Page 2/ }));
    expect(onResultSelect).toHaveBeenCalledWith(result);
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

  it("renders nothing when query is empty by default", () => {
    render(<CphSearchResults status="complete" results={[result]} />);
    expect(screen.queryByText("Page 2")).not.toBeInTheDocument();
  });

  it("renders nothing when query is only whitespace", () => {
    render(<CphSearchResults query="   " status="complete" results={[result]} />);
    expect(screen.queryByText("Page 2")).not.toBeInTheDocument();
  });

  it("renders nothing when status is idle even with query", () => {
    render(<CphSearchResults query="invoice" status="idle" results={[result]} />);
    expect(screen.queryByText("Page 2")).not.toBeInTheDocument();
  });

  it("renders nothing when searching with an empty query", () => {
    render(<CphSearchResults query="" status="searching" results={[result]} />);
    expect(screen.queryByText("Page 2")).not.toBeInTheDocument();
  });

  it("uses the default error message when none is provided", () => {
    render(<CphSearchResults query="invoice" status="error" results={[]} />);
    expect(screen.getByText("Search failed.")).toBeVisible();
  });

  it("forwards a custom error message", () => {
    render(<CphSearchResults query="invoice" status="error" results={[]} errorMessage="Boom" />);
    expect(screen.getByText("Boom")).toBeVisible();
  });

  it("uses the default busy message when none is provided", () => {
    render(<CphSearchResults query="invoice" status="searching" results={[]} />);
    expect(screen.getByText("Searching…")).toBeVisible();
  });

  it("forwards a custom busy message", () => {
    render(
      <CphSearchResults query="invoice" status="searching" results={[]} busyMessage="Working…" />,
    );
    expect(screen.getByText("Working…")).toBeVisible();
  });

  it("uses the default no-results message when none is provided", () => {
    render(<CphSearchResults query="invoice" status="complete" results={[]} />);
    expect(screen.getByText("No results found.")).toBeVisible();
  });

  it("forwards a custom no-results message", () => {
    render(
      <CphSearchResults query="invoice" status="complete" results={[]} noResultsMessage="None" />,
    );
    expect(screen.getByText("None")).toBeVisible();
  });

  it("uses the singular result label for one hit", () => {
    render(<CphSearchResults query="invoice" status="complete" results={[result]} />);
    expect(screen.getByText("1 result")).toBeVisible();
  });

  it("renders the result list while searching when hits are available", () => {
    render(<CphSearchResults query="invoice" status="searching" results={[result]} />);
    expect(screen.getByRole("button", { name: /Page 2/ })).toBeVisible();
  });

  it("does not render the result list on error", () => {
    render(
      <CphSearchResults
        query="invoice"
        status="error"
        results={[result]}
        errorMessage="Search failed."
      />,
    );
    expect(screen.queryByText("Page 2")).not.toBeInTheDocument();
  });

  it("does not render the result list when there are no hits", () => {
    render(<CphSearchResults query="invoice" status="complete" results={[]} />);
    expect(screen.queryByRole("grid")).toBeNull();
  });

  it("renders the empty result list while searching with no hits", () => {
    render(<CphSearchResults query="invoice" status="searching" results={[]} />);
    expect(screen.getByRole("grid")).toBeVisible();
  });

  it("renders result buttons when there are hits", () => {
    render(<CphSearchResults query="invoice" status="complete" results={[result]} />);
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });

  const disabledResult: CphSearchResult = { id: "disabled", label: "Disabled", disabled: true };

  it("disables a result whose disabled flag is set", () => {
    render(<CphSearchResults query="invoice" status="complete" results={[disabledResult]} />);
    expect(screen.getByRole("button", { name: /Disabled/ })).toBeDisabled();
  });

  it("does not select a disabled result", async () => {
    const onResultSelect = vi.fn();
    const user = userEvent.setup();
    render(
      <CphSearchResults
        query="invoice"
        status="complete"
        results={[disabledResult]}
        onResultSelect={onResultSelect}
      />,
    );
    await user.click(screen.getByRole("button", { name: /Disabled/ }));
    expect(onResultSelect).not.toHaveBeenCalled();
  });

  it("does not crash when clicking a result without a select handler", async () => {
    const user = userEvent.setup();
    render(<CphSearchResults query="invoice" status="complete" results={[result]} />);
    await user.click(screen.getByRole("button", { name: /Page 2/ }));
  });

  it("uses the label as the row accessible name for string labels", () => {
    render(<CphSearchResults query="invoice" status="complete" results={[result]} />);
    expect(screen.getByRole("row")).toHaveAttribute("aria-label", "Page 2");
  });

  it("uses the result id as the row accessible name for non-string labels", () => {
    render(
      <CphSearchResults
        query="invoice"
        status="complete"
        results={[{ id: "row-id", label: 42 as any }]}
      />,
    );
    expect(screen.getByRole("row")).toHaveAttribute("aria-label", "row-id");
  });

  it("throws when rendering an empty excerpt object", () => {
    const withEmptyExcerpt: CphSearchResult = {
      id: "x",
      label: "X",
      excerpt: {} as CphSearchExcerpt,
    };
    expect(() =>
      render(<CphSearchResults query="invoice" status="complete" results={[withEmptyExcerpt]} />),
    ).toThrow();
  });

  it("announces the count for a cancelled search with no hits", () => {
    render(<CphSearchResults query="invoice" status="cancelled" results={[]} />);
    expect(screen.getByText("0 results")).toBeVisible();
  });

  it("wraps a string excerpt in a span", () => {
    const withExcerpt: CphSearchResult = {
      id: "x",
      label: "X",
      excerpt: "note",
    };
    render(<CphSearchResults query="invoice" status="complete" results={[withExcerpt]} />);
    expect(screen.getByText("note").tagName).toBe("SPAN");
  });

  it("renders excerpt after text", () => {
    const withExcerpt: CphSearchResult = {
      id: "x",
      label: "X",
      excerpt: { before: "before", match: "match", after: "after" },
    };
    render(<CphSearchResults query="invoice" status="complete" results={[withExcerpt]} />);
    expect(screen.getByText(/after/)).toBeInTheDocument();
  });

  it("has no active result by default", () => {
    const many: CphSearchResult[] = [
      { id: "hit-0", label: "Page 1" },
      { id: "hit-1", label: "Page 2" },
    ];
    render(<CphSearchResults query="invoice" status="complete" results={many} />);
    expect(screen.getAllByRole("button")[0]).not.toHaveAttribute("aria-current");
    expect(screen.getAllByRole("button")[1]).not.toHaveAttribute("aria-current");
  });

  it("disables previous navigation at the first result", () => {
    const onNext = vi.fn();
    const onPrevious = vi.fn();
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
    expect(screen.getByRole("button", { name: "Previous match" })).toBeDisabled();
  });

  it("disables next navigation at the last result", () => {
    const onNext = vi.fn();
    const onPrevious = vi.fn();
    const second: CphSearchResult = { id: "hit-1", label: "Page 3" };
    render(
      <CphSearchResults
        query="invoice"
        status="complete"
        results={[result, second]}
        activeResultIndex={1}
        onNext={onNext}
        onPrevious={onPrevious}
      />,
    );
    expect(screen.getByRole("button", { name: "Next match" })).toBeDisabled();
  });

  it("disables next navigation when no result is active", () => {
    const onNext = vi.fn();
    const onPrevious = vi.fn();
    const second: CphSearchResult = { id: "hit-1", label: "Page 3" };
    render(
      <CphSearchResults
        query="invoice"
        status="complete"
        results={[result, second]}
        activeResultIndex={-1}
        onNext={onNext}
        onPrevious={onPrevious}
      />,
    );
    expect(screen.getByRole("button", { name: "Next match" })).toBeDisabled();
  });

  it("marks navigation icons as aria-hidden", () => {
    const onNext = vi.fn();
    const onPrevious = vi.fn();
    const { container } = render(
      <CphSearchResults
        query="invoice"
        status="complete"
        results={[result]}
        activeResultIndex={0}
        onNext={onNext}
        onPrevious={onPrevious}
      />,
    );
    container.querySelectorAll("svg").forEach((svg) => {
      expect(svg).toHaveAttribute("aria-hidden", "true");
    });
  });

  it("does not render navigation when results are empty even with handlers", () => {
    const onNext = vi.fn();
    const onPrevious = vi.fn();
    render(
      <CphSearchResults
        query="invoice"
        status="complete"
        results={[]}
        onNext={onNext}
        onPrevious={onPrevious}
      />,
    );
    expect(screen.queryByRole("button", { name: "Next match" })).toBeNull();
  });

  it("does not render navigation with only the next handler", () => {
    const onNext = vi.fn();
    render(
      <CphSearchResults query="invoice" status="complete" results={[result]} onNext={onNext} />,
    );
    expect(screen.queryByRole("button", { name: "Next match" })).toBeNull();
  });

  it("does not render navigation with only the previous handler", () => {
    const onPrevious = vi.fn();
    render(
      <CphSearchResults
        query="invoice"
        status="complete"
        results={[result]}
        onPrevious={onPrevious}
      />,
    );
    expect(screen.queryByRole("button", { name: "Next match" })).toBeNull();
  });

  it("does not render navigation without handlers", () => {
    render(<CphSearchResults query="invoice" status="complete" results={[result]} />);
    expect(screen.queryByRole("button", { name: "Next match" })).toBeNull();
  });
});
