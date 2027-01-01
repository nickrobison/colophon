import { useSearch, useSearchHits, useSearchState } from "@embedpdf/react";
import {
  CphSearch,
  CphSearchResults,
  type CphSearchHandle,
  type CphSearchResult,
  type CphSearchStatus,
  composeClassName,
} from "@nickrobison/colophon";
import type { Duration } from "luxon";
import { useCallback, useEffect, useRef, useState } from "react";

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
  /** Debounce delay; default `150ms`, zero disables. */
  debounce?: Duration;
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
  debounce,
  minQueryLength = 1,
  clearOnSelect = true,
  resultsPlacement = "external",
  onResultSelect,
  status: statusOverride,
  className = "",
}: Readonly<CphPdfSearchProps>) {
  const search = useSearch();
  const searchState = useSearchState();
  const hits = useSearchHits();
  const { goTo } = usePdfPageState();

  const [internalQuery, setInternalQuery] = useState(() => defaultQuery);
  const [localError, setLocalError] = useState<Error | null>(null);
  const currentQuery = query ?? internalQuery;
  const searchRef = useRef<CphSearchHandle>(null);
  const clearedEmptyRef = useRef(false);
  const optionKey = [
    matchCase,
    wholeWord,
    matchDiacritics,
    regex,
    ignoreWhitespace,
    minQueryLength,
  ].join("|");
  const previousOptionKey = useRef<string | null>(null);
  const previousSearchRef = useRef(search);

  const setQuery = (value: string) => {
    if (query === undefined) setInternalQuery(value);
    onQueryChange?.(value);
  };

  const clearEngine = useCallback(() => {
    if (clearedEmptyRef.current) {
      return;
    }
    clearedEmptyRef.current = true;
    search.clear();
  }, [search]);

  const runSearch = useCallback(
    async (rawQuery: string) => {
      const text = rawQuery.trim();
      if (text.length === 0) {
        clearEngine();
        return;
      }
      if (text.length < minQueryLength) {
        return;
      }
      const options: Record<string, boolean> = {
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
      clearedEmptyRef.current = false;
      try {
        const found = await search.search({ text, ...options });
        if (found.status === "superseded" || found.status === "cancelled") return;
        setLocalError(null);
      } catch (cause) {
        setLocalError(toError(cause));
      }
    },
    [
      clearEngine,
      search,
      regex,
      matchCase,
      wholeWord,
      matchDiacritics,
      ignoreWhitespace,
      minQueryLength,
    ],
  );

  useEffect(() => {
    if (currentQuery.trim().length === 0) {
      clearEngine();
    }
  }, [clearEngine, currentQuery]);

  useEffect(() => {
    const optionChanged = previousOptionKey.current !== optionKey;
    const searchChanged = previousSearchRef.current !== search;
    if (!optionChanged && !searchChanged) {
      return;
    }
    previousOptionKey.current = optionKey;
    previousSearchRef.current = search;
    if (currentQuery.trim().length === 0) {
      return;
    }
    searchRef.current?.scheduleDebouncedQueryChange();
  }, [currentQuery, optionKey, search]);

  const results = hits.map((hit) => ({
    id: `${hit.pageIndex}:${hit.start}:${hit.count}`,
    label: `Page ${hit.pageIndex + 1}`,
    ...(hit.snippet ? { excerpt: hit.snippet } : {}),
  }));

  const handleClear = () => {
    clearEngine();
    setQuery("");
  };

  const handleNext = () => {
    search.nextHit();
  };

  const handlePrevious = () => {
    search.previousHit();
  };

  const handleActiveResultIndexChange = (index: number) => {
    if (index < 0) return;
    search.goToHit(index);
  };

  const handleResultSelect = (result: CphSearchResult) => {
    const hit = hits.find(
      (candidate) => `${candidate.pageIndex}:${candidate.start}:${candidate.count}` === result.id,
    );
    if (hit) {
      // goToHit sets the active highlight; goTo navigates to the page.
      search.goToHit(hit);
      goTo(hit.pageIndex + 1);
    }
    if (clearOnSelect) handleClear();
    onResultSelect?.(result);
  };

  const status: CphSearchStatus = statusOverride ?? (localError ? "error" : searchState.status);

  // Use total hit count from search state for the "N results" announcement,
  // not just the displayed subset.
  const totalHitCount = searchState.hitCount ?? results.length;

  return (
    <div className={composeClassName("cph-pdf-search", className)}>
      <CphSearch
        {...(label !== undefined ? { label } : {})}
        {...(placeholder !== undefined ? { placeholder } : {})}
        {...(query !== undefined ? { query } : {})}
        defaultQuery={defaultQuery}
        onQueryChange={setQuery}
        {...(debounce !== undefined ? { debounce } : {})}
        ref={searchRef}
        onDebouncedQueryChange={(value) => {
          void runSearch(value);
        }}
        onClear={clearEngine}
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
