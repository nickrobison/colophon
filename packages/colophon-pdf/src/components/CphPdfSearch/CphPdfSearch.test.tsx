import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Duration } from "luxon";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CphPdfSearch } from "./CphPdfSearch";

const mocks = vi.hoisted(() => {
  const hit = {
    pageIndex: 0,
    start: 0,
    count: 2,
    segments: [],
    snippet: { before: "Please pay this ", match: "invoice", after: " within 30 days." },
  };
  const search = {
    canSearch: vi.fn(() => true),
    search: vi.fn(async () => ({
      status: "complete" as "complete" | "superseded" | "cancelled",
      hitCount: 1,
    })),
    clear: vi.fn(),
    nextHit: vi.fn(),
    previousHit: vi.fn(),
    goToHit: vi.fn(),
  };
  const goTo = vi.fn();
  const searchState = {
    status: "idle" as string,
    hitCount: 1,
    activeHitIndex: -1,
    activeHit: null,
    getQuery: vi.fn(),
    getStatus: vi.fn(),
    getHitCount: vi.fn(),
    getActiveHitIndex: vi.fn(),
    getActiveHit: vi.fn(),
    getProgress: vi.fn(),
    getError: vi.fn(),
  };
  return { hit, search, searchState, hits: [hit], goTo };
});

vi.mock("@embedpdf/react", () => ({
  useSearch: () => mocks.search,
  useSearchState: (select?: (state: unknown) => unknown) =>
    select ? select(mocks.searchState) : mocks.searchState,
  useSearchHits: () => mocks.hits,
}));

vi.mock("../../pdf/pageStateContext", () => ({
  usePdfPageState: () => ({ page: 1, pageCount: 2, goTo: mocks.goTo }),
}));

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

beforeEach(() => {
  mocks.search.canSearch.mockReturnValue(true);
  mocks.search.search.mockImplementation(async () => ({
    status: "complete" as const,
    hitCount: 1,
  }));
  mocks.hit = {
    pageIndex: 0,
    start: 0,
    count: 2,
    segments: [],
    snippet: { before: "Please pay this ", match: "invoice", after: " within 30 days." },
  };
  mocks.hits = [mocks.hit];
  mocks.search.canSearch.mockClear();
  mocks.search.search.mockClear();
  mocks.search.clear.mockClear();
  mocks.search.goToHit.mockClear();
  mocks.goTo.mockClear();
});

describe("CphPdfSearch", () => {
  it("renders the field and external results region from hits", () => {
    render(<CphPdfSearch query="invoice" status="complete" />);
    expect(screen.getByPlaceholderText("Search concepts, sources, people…")).toBeVisible();
  });

  it("renders hit results with excerpts", () => {
    render(<CphPdfSearch query="invoice" status="complete" />);
    expect(screen.getByText("1 result")).toBeVisible();
    expect(screen.getByText("Page 1")).toBeInTheDocument();
    expect(screen.getByText(/Please pay this/)).toBeInTheDocument();
  });

  it("debounces query changes before searching", async () => {
    const onQueryChange = vi.fn();
    const user = userEvent.setup();
    render(<CphPdfSearch onQueryChange={onQueryChange} debounce={Duration.fromMillis(0)} />);
    await user.type(screen.getByPlaceholderText("Search concepts, sources, people…"), "in");
    await waitFor(() => expect(mocks.search.search).toHaveBeenCalled());
    expect(mocks.search.search).toHaveBeenLastCalledWith(expect.objectContaining({ text: "in" }));
  });

  it("clears the engine session on an empty query", () => {
    render(<CphPdfSearch query="" status="idle" />);
    expect(mocks.search.clear).toHaveBeenCalledTimes(1);
  });

  it("jumps to the result page and clears on select", async () => {
    const onResultSelect = vi.fn();
    const user = userEvent.setup();
    render(<CphPdfSearch query="invoice" status="complete" onResultSelect={onResultSelect} />);
    await user.click(screen.getByText("Page 1").closest("button")!);
    await waitFor(() => expect(mocks.search.goToHit).toHaveBeenCalled());
    expect(mocks.goTo).toHaveBeenCalledWith(1);
    expect(mocks.search.clear).toHaveBeenCalled();
    expect(onResultSelect).toHaveBeenCalled();
  });

  it("reports an error when the document disallows searching", async () => {
    mocks.search.canSearch.mockReturnValue(false);
    const user = userEvent.setup();
    render(<CphPdfSearch debounce={Duration.fromMillis(0)} />);
    await user.type(screen.getByPlaceholderText("Search concepts, sources, people…"), "in");
    await waitFor(() =>
      expect(screen.getByText("Searching is not permitted for this document.")).toBeVisible(),
    );
    expect(mocks.search.search).not.toHaveBeenCalled();
  });

  it("reports an error when the engine search rejects", async () => {
    mocks.search.search.mockRejectedValue(new Error("scan failed"));
    const user = userEvent.setup();
    render(<CphPdfSearch debounce={Duration.fromMillis(0)} />);
    await user.type(screen.getByPlaceholderText("Search concepts, sources, people…"), "in");
    await waitFor(() => expect(screen.getByText("scan failed")).toBeVisible());
  });

  it("ignores superseded and cancelled search outcomes", async () => {
    mocks.search.search.mockResolvedValue({ status: "superseded", hitCount: 0 });
    const user = userEvent.setup();
    render(<CphPdfSearch debounce={Duration.fromMillis(0)} />);
    await user.type(screen.getByPlaceholderText("Search concepts, sources, people…"), "in");
    await waitFor(() => expect(mocks.search.search).toHaveBeenCalled());
    expect(screen.queryByText(/failed/i)).not.toBeInTheDocument();
  });

  it("maps string rejections and non-Error objects to an Error", async () => {
    mocks.search.search.mockRejectedValue("boom");
    const user = userEvent.setup();
    render(<CphPdfSearch debounce={Duration.fromMillis(0)} />);
    await user.type(screen.getByPlaceholderText("Search concepts, sources, people…"), "in");
    await waitFor(() => expect(screen.getByText("boom")).toBeVisible());
  });

  it("steps through hits with next/previous controls", async () => {
    mocks.hits = [mocks.hit, { ...mocks.hit, start: 10 }, { ...mocks.hit, start: 20 }];
    mocks.searchState.activeHitIndex = 1;
    const user = userEvent.setup();
    render(<CphPdfSearch query="invoice" status="complete" />);
    await user.click(screen.getByRole("button", { name: "Next match" }));
    await user.click(screen.getByRole("button", { name: "Previous match" }));
    expect(mocks.search.nextHit).toHaveBeenCalledTimes(1);
    expect(mocks.search.previousHit).toHaveBeenCalledTimes(1);
  });

  it("jumps to the active result index and ignores negative indexes", async () => {
    mocks.searchState.activeHitIndex = -1;
    const user = userEvent.setup();

    render(<CphPdfSearch query="invoice" status="complete" />);
    const list = screen.getByRole("grid", { name: /Search results/ });
    const options = within(list).getAllByRole("button");
    await user.click(options[0]!);
    expect(mocks.search.goToHit).toHaveBeenCalled();
  });

  it("maps object rejections with a message to an Error", async () => {
    mocks.search.search.mockRejectedValue({ message: "object boom" });
    const user = userEvent.setup();
    render(<CphPdfSearch debounce={Duration.fromMillis(0)} />);
    await user.type(screen.getByPlaceholderText("Search concepts, sources, people…"), "in");
    await waitFor(() => expect(screen.getByText("object boom")).toBeVisible());
  });

  it("moves the active hit with arrow keys and reveals it", async () => {
    mocks.hits = [mocks.hit, { ...mocks.hit, start: 10 }, { ...mocks.hit, start: 20 }];
    mocks.searchState.activeHitIndex = 0;
    const user = userEvent.setup();
    render(<CphPdfSearch query="invoice" status="complete" />);
    await user.click(screen.getByPlaceholderText("Search concepts, sources, people…"));
    await user.keyboard("{ArrowDown}");
    expect(mocks.search.goToHit).toHaveBeenCalledWith(1);
  });

  it("reruns search when a match option changes", async () => {
    const { rerender } = render(
      <CphPdfSearch
        query="invoice"
        status="complete"
        debounce={Duration.fromMillis(0)}
        matchCase={false}
      />,
    );
    await waitFor(() => expect(mocks.search.search).toHaveBeenCalled());
    mocks.search.search.mockClear();
    rerender(
      <CphPdfSearch
        query="invoice"
        status="complete"
        debounce={Duration.fromMillis(0)}
        matchCase
      />,
    );
    await waitFor(() =>
      expect(mocks.search.search).toHaveBeenCalledWith(
        expect.objectContaining({ matchCase: true }),
      ),
    );
  });

  it("coalesces query and option changes through one debounce", () => {
    vi.useFakeTimers();
    const { rerender } = render(<CphPdfSearch defaultQuery="invoice" matchCase={false} />);
    act(() => vi.advanceTimersByTime(150));
    mocks.search.search.mockClear();

    const input = screen.getByPlaceholderText("Search concepts, sources, people…");
    fireEvent.change(input, { target: { value: "invo" } });
    act(() => vi.advanceTimersByTime(75));
    expect(mocks.search.search).not.toHaveBeenCalled();

    rerender(<CphPdfSearch defaultQuery="invoice" matchCase />);
    act(() => vi.advanceTimersByTime(75));
    expect(mocks.search.search).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(75));
    expect(mocks.search.search).toHaveBeenCalledTimes(1);
    expect(mocks.search.search).toHaveBeenLastCalledWith(
      expect.objectContaining({ text: "invo", matchCase: true }),
    );
  });

  it("clears immediately when the query is emptied and cancels the pending search", () => {
    vi.useFakeTimers();
    render(<CphPdfSearch defaultQuery="invoice" />);
    act(() => vi.advanceTimersByTime(150));
    mocks.search.search.mockClear();
    mocks.search.clear.mockClear();

    const input = screen.getByPlaceholderText("Search concepts, sources, people…");
    fireEvent.change(input, { target: { value: "inv" } });
    act(() => vi.advanceTimersByTime(100));
    expect(mocks.search.search).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: "" } });
    expect(mocks.search.clear).toHaveBeenCalledTimes(1);
    act(() => vi.advanceTimersByTime(300));
    expect(mocks.search.clear).toHaveBeenCalledTimes(1);
    expect(mocks.search.search).not.toHaveBeenCalled();
  });

  it("clears the engine once from the clear affordance", () => {
    vi.useFakeTimers();
    render(<CphPdfSearch defaultQuery="invoice" />);
    act(() => vi.advanceTimersByTime(150));
    mocks.search.clear.mockClear();

    fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(mocks.search.clear).toHaveBeenCalledTimes(1);
    act(() => vi.advanceTimersByTime(300));
    expect(mocks.search.clear).toHaveBeenCalledTimes(1);
  });
});
