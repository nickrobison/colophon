import { Search } from "lucide-react";
import { useId, useState, type KeyboardEvent } from "react";
import { Button, Input, SearchField } from "react-aria-components";

import { CphSearchResults, type CphSearchResult, type CphSearchStatus } from "./CphSearchResults";

export interface CphSearchProps {
  /** Accessible label; default `"Search"`. */
  label?: string | undefined;
  /** Input placeholder; default `"Search concepts, sources, people…"`. */
  placeholder?: string | undefined;
  /** Controlled current query; omit for uncontrolled (internal state). */
  query?: string | undefined;
  /** Uncontrolled initial query. */
  defaultQuery?: string | undefined;
  /** Fired on every query change. */
  onQueryChange?: ((value: string) => void) | undefined;
  /** Fired on submit with the current query. */
  onSubmit?: ((value: string) => void) | undefined;
  /** Fired when the clear affordance is used. */
  onClear?: (() => void) | undefined;
  disabled?: boolean | undefined;
  className?: string | undefined;
  /** Matches to render; omitted/empty hides the results region. */
  results?: readonly CphSearchResult[] | undefined;
  /** `"attached"` renders results inside the field container (default);
   *  `"external"` leaves placement to the consumer via `CphSearchResults`. */
  resultsPlacement?: "attached" | "external" | undefined;
  /** Maximum results rendered; default `8`. */
  maxResults?: number | undefined;
  /** Active match index (into the full results array, `-1` = none). */
  activeResultIndex?: number | undefined;
  onActiveResultIndexChange?: ((index: number) => void) | undefined;
  onResultSelect?: ((result: CphSearchResult) => void) | undefined;
  /** Whether match navigation affordances render; default `false`. */
  showMatchNavigation?: boolean | undefined;
  onNextResult?: (() => void) | undefined;
  onPreviousResult?: (() => void) | undefined;
  status?: CphSearchStatus | undefined;
  errorMessage?: string | undefined;
  noResultsMessage?: string | undefined;
  busyMessage?: string | undefined;
  clearLabel?: string | undefined;
  nextLabel?: string | undefined;
  previousLabel?: string | undefined;
  resultsLabel?: string | undefined;
}

const DEFAULT_PLACEHOLDER = "Search concepts, sources, people…";

/**
 * Colophon search: field + clear + live count + results (attached or
 * external). Presentational only — the consumer owns query state and the
 * search work (see `CphPdfSearch` in `@nickrobison/colophon-pdf`).
 */
export function CphSearch({
  label = "Search",
  placeholder = DEFAULT_PLACEHOLDER,
  query,
  defaultQuery = "",
  onQueryChange,
  onSubmit,
  onClear,
  disabled = false,
  className = "",
  results,
  resultsPlacement = "attached",
  maxResults = 8,
  activeResultIndex = -1,
  onActiveResultIndexChange,
  onResultSelect,
  showMatchNavigation = false,
  onNextResult,
  onPreviousResult,
  status = "idle",
  errorMessage,
  noResultsMessage,
  busyMessage,
  clearLabel = "Clear search",
  nextLabel: _nextLabel,
  previousLabel: _previousLabel,
  resultsLabel = "Search results",
}: CphSearchProps) {
  const inputId = useId();
  const [internalQuery, setInternalQuery] = useState(() => defaultQuery);
  const currentQuery = query ?? internalQuery;

  const setQuery = (value: string) => {
    if (query === undefined) setInternalQuery(value);
    onQueryChange?.(value);
  };

  const showResults =
    resultsPlacement === "attached" &&
    (query ?? internalQuery).trim().length > 0 &&
    status !== "idle" &&
    results !== undefined;

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" && results) {
      event.preventDefault();
      const nextIndex = Math.min(activeResultIndex + 1, results.length - 1);
      onActiveResultIndexChange?.(nextIndex);
    } else if (event.key === "ArrowUp" && results) {
      event.preventDefault();
      const prevIndex = Math.max(activeResultIndex - 1, 0);
      onActiveResultIndexChange?.(prevIndex);
    } else if (event.key === "Enter" && results) {
      const target = results[activeResultIndex];
      if (target) {
        event.preventDefault();
        onResultSelect?.(target);
      }
    }
  };

  const handleClear = () => {
    setQuery("");
    onClear?.();
  };

  const handleSubmit = (value: string) => {
    onSubmit?.(value);
  };

  return (
    <div className={["cph-search", className].filter(Boolean).join(" ")}>
      <SearchField
        aria-label={label}
        className="cph-search"
        value={currentQuery}
        onChange={(value) => setQuery(value)}
        isDisabled={disabled}
        onClear={handleClear}
        onSubmit={handleSubmit}
      >
        <Search size={16} aria-hidden="true" />
        <Input
          id={inputId}
          className="cph-search__input"
          placeholder={placeholder}
          value={currentQuery}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={handleKeyDown}
        />
        <Button className="cph-search__clear" aria-label={clearLabel} />
      </SearchField>
      {showResults && results ? (
        <CphSearchResults
          results={results}
          query={currentQuery}
          status={status}
          hitCount={results.length}
          maxResults={maxResults}
          activeResultIndex={activeResultIndex}
          onResultSelect={onResultSelect}
          onActiveResultIndexChange={onActiveResultIndexChange}
          onNext={showMatchNavigation ? onNextResult : undefined}
          onPrevious={showMatchNavigation ? onPreviousResult : undefined}
          resultsLabel={resultsLabel}
          noResultsMessage={noResultsMessage}
          busyMessage={busyMessage}
          errorMessage={errorMessage}
        />
      ) : null}
    </div>
  );
}
