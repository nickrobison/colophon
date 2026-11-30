import { useSearch, useSearchHits, useSearchState } from "@embedpdf/react";
import {
  CphSearch,
  CphSearchResults,
  type CphSearchResult,
  type CphSearchStatus,
} from "@nickrobison/colophon";
import { useCallback, useEffect, useMemo, useState } from "react";

import { usePdfPageState } from "../../pdf/pageStateContext";

export interface CphPdfSearchProps {
  /** Controlled current query; omit for uncontrolled (internal state). */
  query?: string;
  /** Controlled: fired when the query changes (user typing or clear). */
  onQueryChange?: (value: string) => void;
  /** Uncontrolled initial query. */
  defaultQuery?: string;
  /** Input placeholder. */
  placeholder?: string;
  /** Accessible label. */
  label?: string;
  /** Maximum results rendered; default `8`. */
  maxResults?: number;
  matchCase?: boolean;
  wholeWord?: boolean;
  matchDiacritics?: boolean;
  regex?: boolean;
  ignoreWhitespace?: boolean;
  /** Debounce in ms; default `150`, `0` disables. */
  debounceMs?: number;
  /** Minimum query length before searching; default `1`. */
  minQueryLength?: number;
  /** Fire on result select; also clears the query unless `false`. */
  clearOnSelect?: boolean;
  /** `"attached"` (default for `CphSearch`) or `"external"` (stage overlay). */
  resultsPlacement?: "attached" | "external";
  /** Fired when a result is selected. */
  onResultSelect?: (result: CphSearchResult) => void;
  /** Optional status override; omit to read the engine state. */
  status?: CphSearchStatus;
  className?: string;
}

function toError(cause: unknown): Error {
  if (cause instanceof Error) return cause;
  if (typeof cause === "object" && cause !== null && "message" in cause) {
    return new Error(String((cause as { message?: unknown }).message));
  }
  return new Error(String(cause));
}

/**
 * Document search: wraps EmbedPDF's search capability in the Colophon
 * `CphSearch` surface (query, debounce, hits→results mapping, navigation,
 * jump-to-page). Presentational pieces live in core; this is the wiring.
 */
export function CphPdfSearch({
  query,
  onQueryChange,
  defaultQuery = "",
  placeholder,
  label,
  maxResults = 8,
  matchCase,
  wholeWord,
  matchDiacritics,
  regex,
  ignoreWhitespace,
  debounceMs = 150,
  minQueryLength = 1,
  clearOnSelect = true,
  resultsPlacement = "external",
  onResultSelect,
  status: statusOverride,
  className = "",
}: CphPdfSearchProps) {
  const search = useSearch();
  const searchState = useSearchState();
  const hits = useSearchHits();
  const { goTo } = usePdfPageState();

  const [internalQuery, setInternalQuery] = useState(() => defaultQuery);
  const [localError, setLocalError] = useState<Error | null>(null);
  const currentQuery = query ?? internalQuery;

  const setQuery = useCallback(
    (value: string) => {
      if (query === undefined) setInternalQuery(value);
      onQueryChange?.(value);
    },
    [query, onQueryChange],
  );

  const runSearch = useCallback(
    async (text: string) => {
      const next: Record<string, boolean> = {
        ...(regex ? { regex: true } : {}),
        ...(matchCase ? { matchCase: true } : {}),
        ...(wholeWord ? { wholeWord: true } : {}),
        ...(matchDiacritics ? { matchDiacritics: true } : {}),
        ...(ignoreWhitespace ? { ignoreWhitespace: true } : {}),
      };
      if (!search.canSearch({ snippets: true })) {
        setLocalError(new Error("Searching is not permitted for this document."));
        return;
      }
      try {
        const found = await search.search({ text, ...next });
        if (found.status === "superseded" || found.status === "cancelled") return;
        setLocalError(null);
      } catch (cause) {
        setLocalError(toError(cause));
      }
    },
    [search, regex, matchCase, wholeWord, matchDiacritics, ignoreWhitespace],
  );

  useEffect(() => {
    const text = currentQuery.trim();
    if (text.length < minQueryLength) {
      if (text.length === 0) void search.clear();
      return;
    }
    const timer = setTimeout(() => {
      void runSearch(text);
    }, debounceMs);
    return () => clearTimeout(timer);
  }, [currentQuery, minQueryLength, debounceMs, runSearch, search]);

  const results = useMemo(
    () =>
      hits.map((hit) => ({
        id: `${hit.pageIndex}:${hit.start}:${hit.count}`,
        label: `Page ${hit.pageIndex + 1}`,
        ...(hit.snippet ? { excerpt: hit.snippet } : {}),
      })),
    [hits],
  );

  const handleClear = useCallback(() => {
    void search.clear();
    setQuery("");
  }, [search, setQuery]);

  const handleNext = useCallback(() => {
    void search.nextHit();
  }, [search]);

  const handlePrevious = useCallback(() => {
    void search.previousHit();
  }, [search]);

  const handleActiveResultIndexChange = useCallback(
    (index: number) => {
      if (index < 0) return;
      void search.goToHit(index);
    },
    [search],
  );

  const handleResultSelect = useCallback(
    (result: CphSearchResult) => {
      const hit = hits.find(
        (candidate) => `${candidate.pageIndex}:${candidate.start}:${candidate.count}` === result.id,
      );
      if (hit) {
        // goToHit sets the active highlight; goTo navigates to the page.
        void search.goToHit(hit);
        goTo(hit.pageIndex + 1);
      }
      if (clearOnSelect) handleClear();
      onResultSelect?.(result);
    },
    [hits, search, goTo, clearOnSelect, handleClear, onResultSelect],
  );

  const status: CphSearchStatus = statusOverride ?? (localError ? "error" : searchState.status);

  // Use total hit count from search state for the "N results" announcement,
  // not just the displayed subset.
  const totalHitCount = searchState.hitCount ?? results.length;

  return (
    <div className={["cph-pdf-search", className].filter(Boolean).join(" ")}>
      <CphSearch
        {...(label !== undefined ? { label } : {})}
        {...(placeholder !== undefined ? { placeholder } : {})}
        {...(query !== undefined ? { query } : {})}
        defaultQuery={defaultQuery}
        onQueryChange={setQuery}
        onClear={handleClear}
        results={results}
        resultsPlacement={resultsPlacement}
        maxResults={maxResults}
        activeResultIndex={searchState.activeHitIndex}
        onActiveResultIndexChange={handleActiveResultIndexChange}
        onResultSelect={handleResultSelect}
        onNextResult={handleNext}
        onPreviousResult={handlePrevious}
        showMatchNavigation
        status={status}
        errorMessage={localError?.message ?? "Search failed."}
      />
      {resultsPlacement === "external" ? (
        <CphSearchResults
          results={results}
          query={currentQuery}
          status={status}
          hitCount={totalHitCount}
          maxResults={maxResults}
          activeResultIndex={searchState.activeHitIndex}
          onResultSelect={handleResultSelect}
          onActiveResultIndexChange={handleActiveResultIndexChange}
          onNext={handleNext}
          onPrevious={handlePrevious}
          resultsLabel="Search results"
          errorMessage={localError?.message ?? "Search failed."}
        />
      ) : null}
    </div>
  );
}
