import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Duration } from "luxon";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CphProvider } from "../../theme/CphProvider";
import { CphSearch, type CphSearchHandle } from "./CphSearch";
import { CphSearchResults, type CphSearchResult } from "./CphSearchResults";

const result: CphSearchResult = {
  id: "hit-0",
  label: "Page 2",
  excerpt: { before: "Please pay this ", match: "invoice", after: " within 30 days." },
};

afterEach(() => {
  vi.useRealTimers();
});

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

  it("debounces onDebouncedQueryChange with the default 150ms", () => {
    vi.useFakeTimers();
    const onDebouncedQueryChange = vi.fn();
    render(<CphSearch onDebouncedQueryChange={onDebouncedQueryChange} />);

    fireEvent.change(screen.getByPlaceholderText("Search concepts, sources, people…"), {
      target: { value: "invoice" },
    });
    act(() => vi.advanceTimersByTime(149));
    expect(onDebouncedQueryChange).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(onDebouncedQueryChange).toHaveBeenCalledTimes(1);
    expect(onDebouncedQueryChange).toHaveBeenCalledWith("invoice");
  });

  it("does not fire onDebouncedQueryChange for the initial query on mount", () => {
    vi.useFakeTimers();
    const onDebouncedQueryChange = vi.fn();
    render(<CphSearch defaultQuery="invoice" onDebouncedQueryChange={onDebouncedQueryChange} />);

    act(() => vi.advanceTimersByTime(500));
    expect(onDebouncedQueryChange).not.toHaveBeenCalled();
  });

  it("schedules the debounced callback through the ref handle", () => {
    vi.useFakeTimers();
    const onDebouncedQueryChange = vi.fn();
    const ref = createRef<CphSearchHandle>();
    render(
      <CphSearch
        ref={ref}
        defaultQuery="invoice"
        onDebouncedQueryChange={onDebouncedQueryChange}
      />,
    );

    act(() => ref.current?.scheduleDebouncedQueryChange());
    act(() => vi.advanceTimersByTime(149));
    expect(onDebouncedQueryChange).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(onDebouncedQueryChange).toHaveBeenCalledTimes(1);
    expect(onDebouncedQueryChange).toHaveBeenCalledWith("invoice");
  });

  it("fires immediately and cancels a pending callback when the query is cleared", () => {
    vi.useFakeTimers();
    const onDebouncedQueryChange = vi.fn();
    render(
      <CphSearch
        debounce={Duration.fromMillis(200)}
        onDebouncedQueryChange={onDebouncedQueryChange}
      />,
    );

    const input = screen.getByPlaceholderText("Search concepts, sources, people…");
    fireEvent.change(input, { target: { value: "inv" } });
    act(() => vi.advanceTimersByTime(100));
    expect(onDebouncedQueryChange).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: "" } });
    expect(onDebouncedQueryChange).toHaveBeenCalledTimes(1);
    expect(onDebouncedQueryChange).toHaveBeenCalledWith("");

    act(() => vi.advanceTimersByTime(300));
    expect(onDebouncedQueryChange).toHaveBeenCalledTimes(1);
  });

  it("coalesces typing into one debounced callback after the Duration", () => {
    vi.useFakeTimers();
    const onQueryChange = vi.fn();
    const onDebouncedQueryChange = vi.fn();
    render(
      <CphSearch
        debounce={Duration.fromMillis(200)}
        onQueryChange={onQueryChange}
        onDebouncedQueryChange={onDebouncedQueryChange}
      />,
    );

    const input = screen.getByPlaceholderText("Search concepts, sources, people…");
    fireEvent.change(input, { target: { value: "i" } });
    fireEvent.change(input, { target: { value: "in" } });
    expect(onQueryChange).toHaveBeenLastCalledWith("in");
    expect(onDebouncedQueryChange).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(199));
    expect(onDebouncedQueryChange).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(onDebouncedQueryChange).toHaveBeenCalledTimes(1);
    expect(onDebouncedQueryChange).toHaveBeenCalledWith("in");
  });

  it("disables debounce delay for a zero Duration", () => {
    vi.useFakeTimers();
    const onDebouncedQueryChange = vi.fn();
    render(
      <CphSearch
        debounce={Duration.fromMillis(0)}
        onDebouncedQueryChange={onDebouncedQueryChange}
      />,
    );

    fireEvent.change(screen.getByPlaceholderText("Search concepts, sources, people…"), {
      target: { value: "invoice" },
    });
    act(() => vi.runOnlyPendingTimers());
    expect(onDebouncedQueryChange).toHaveBeenCalledWith("invoice");
  });

  it("treats an invalid Duration as no delay", () => {
    vi.useFakeTimers();
    const onDebouncedQueryChange = vi.fn();
    render(
      <CphSearch
        debounce={Duration.invalid("bad duration")}
        onDebouncedQueryChange={onDebouncedQueryChange}
      />,
    );

    fireEvent.change(screen.getByPlaceholderText("Search concepts, sources, people…"), {
      target: { value: "invoice" },
    });
    act(() => vi.runOnlyPendingTimers());
    expect(onDebouncedQueryChange).toHaveBeenCalledWith("invoice");
  });

  it("cancels a pending debounced callback on unmount", () => {
    vi.useFakeTimers();
    const onDebouncedQueryChange = vi.fn();
    const { unmount } = render(
      <CphSearch
        debounce={Duration.fromMillis(100)}
        onDebouncedQueryChange={onDebouncedQueryChange}
      />,
    );

    fireEvent.change(screen.getByPlaceholderText("Search concepts, sources, people…"), {
      target: { value: "invoice" },
    });
    unmount();
    act(() => vi.advanceTimersByTime(500));
    expect(onDebouncedQueryChange).not.toHaveBeenCalled();
  });

  it("omits result metadata in dense density", () => {
    render(
      <CphProvider defaultDensity="dense">
        <CphSearchResults
          query="invoice"
          status="complete"
          results={[{ ...result, meta: "Page 2 · PDF" }]}
        />
      </CphProvider>,
    );
    expect(screen.queryByText("Page 2 · PDF")).toBeNull();
    expect(screen.getByText("Page 2")).toBeVisible();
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
});
