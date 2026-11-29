import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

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
    search: vi.fn(async () => ({ status: "complete" as const, hitCount: 1 })),
    clear: vi.fn(),
    nextHit: vi.fn(),
    previousHit: vi.fn(),
    goToHit: vi.fn(),
  };
  const goTo = vi.fn();
  const searchState = {
    status: "idle" as string,
    hitCount: 0,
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

beforeEach(() => {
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
    render(<CphPdfSearch onQueryChange={onQueryChange} debounceMs={0} />);
    await user.type(screen.getByPlaceholderText("Search concepts, sources, people…"), "in");
    await waitFor(() => expect(mocks.search.search).toHaveBeenCalled());
    expect(mocks.search.search).toHaveBeenLastCalledWith(expect.objectContaining({ text: "in" }));
  });

  it("clears the engine session on an empty query", () => {
    render(<CphPdfSearch query="" status="idle" />);
    expect(mocks.search.clear).toHaveBeenCalled();
  });

  it("jumps to the result page and clears on select", async () => {
    const onResultSelect = vi.fn();
    const user = userEvent.setup();
    render(<CphPdfSearch query="invoice" status="complete" onResultSelect={onResultSelect} />);
    await user.click(screen.getByText("Page 1").closest("button") as HTMLElement);
    await waitFor(() => expect(mocks.search.goToHit).toHaveBeenCalled());
    expect(mocks.goTo).toHaveBeenCalledWith(1);
    expect(mocks.search.clear).toHaveBeenCalled();
    expect(onResultSelect).toHaveBeenCalled();
  });
});
