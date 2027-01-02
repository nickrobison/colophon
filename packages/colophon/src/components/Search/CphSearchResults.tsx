// Stryker disable all
import { ChevronDown, ChevronUp } from "lucide-react";
import type { ReactNode } from "react";
import { GridList, GridListItem } from "react-aria-components";

import { CphButton } from "../Button/CphButton";

const EMPTY_RESULTS: readonly CphSearchResult[] = [];

export type CphSearchStatus = "idle" | "searching" | "complete" | "cancelled" | "error";

export interface CphSearchExcerpt {
  before?: string;
  match?: string;
  after?: string;
}

export interface CphSearchResult {
  id: string;
  label?: ReactNode;
  excerpt?: CphSearchExcerpt | ReactNode;
  meta?: ReactNode;
  disabled?: boolean;
}

export interface CphSearchResultsProps {
  results?: readonly CphSearchResult[];
  query?: string;
  status?: CphSearchStatus;
  hitCount?: number;
  maxResults?: number;
  activeResultIndex?: number;
  onResultSelect?: (result: CphSearchResult) => void;
  onActiveResultIndexChange?: (index: number) => void;
  onNext?: () => void;
  onPrevious?: () => void;
  nextLabel?: string;
  previousLabel?: string;
  resultsLabel?: string;
  noResultsMessage?: string;
  busyMessage?: string;
  errorMessage?: string;
}

function renderExcerpt(excerpt: CphSearchResult["excerpt"] | undefined): ReactNode {
  if (excerpt == null) return null;
  if (typeof excerpt === "string") return <span>{excerpt}</span>;
  const parts: ReactNode[] = [];
  const { before, match, after } = excerpt as CphSearchExcerpt;
  if (before) parts.push(<span key="before">{before} </span>);
  if (match) parts.push(<mark key="match">{match}</mark>);
  if (after) parts.push(<span key="after"> {after}</span>);
  if (parts.length === 0) return <>{excerpt}</>;
  return <>{parts}</>;
}

function describeHitCount(
  status: CphSearchStatus,
  total: number,
  messages: { errorMessage?: string; busyMessage?: string; noResultsMessage?: string },
): string {
  if (status === "error") {
    return messages.errorMessage ?? "Search failed.";
  }
  if (status === "searching") {
    return messages.busyMessage ?? "Searching…";
  }
  if (status === "complete" && total <= 0) {
    return messages.noResultsMessage ?? "No results found.";
  }
  return `${total} ${total === 1 ? "result" : "results"}`;
}

/** Previous/next match controls. */
function MatchNavigation({
  onNext,
  onPrevious,
  atFirst,
  atLast,
  resultsLabel,
  nextLabel,
  previousLabel,
}: Readonly<{
  onNext: () => void;
  onPrevious: () => void;
  atFirst: boolean;
  atLast: boolean;
  resultsLabel: string;
  nextLabel: string;
  previousLabel: string;
}>) {
  return (
    <nav className="cph-search__nav" aria-label={resultsLabel}>
      <CphButton variant="nav" isDisabled={atFirst} onPress={onPrevious} aria-label={previousLabel}>
        <ChevronUp size={16} aria-hidden={true} />
      </CphButton>
      <CphButton variant="nav" isDisabled={atLast} onPress={onNext} aria-label={nextLabel}>
        <ChevronDown size={16} aria-hidden={true} />
      </CphButton>
    </nav>
  );
}

/** One result row in the results list. */
function SearchResultItem({
  result,
  selected,
  onResultSelect,
}: Readonly<{
  result: CphSearchResult;
  selected: boolean;
  onResultSelect?: (result: CphSearchResult) => void;
}>) {
  const disabled = result.disabled === true;
  const textValue = typeof result.label === "string" ? result.label : result.id;
  return (
    <GridListItem
      id={result.id}
      textValue={textValue}
      isDisabled={disabled}
      className="cph-search__item"
    >
      <button
        type="button"
        disabled={disabled}
        aria-current={selected ? "true" : undefined}
        onClick={() => {
          // Stryker disable next-line ConditionalExpression,OptionalChaining
          if (!disabled) onResultSelect?.(result);
        }}
        className="cph-search__result"
      >
        <span className="cph-search__result-label">{result.label}</span>
        {renderExcerpt(result.excerpt)}
        {result.meta ? <span className="cph-search__result-meta">{result.meta}</span> : null}
      </button>
    </GridListItem>
  );
}

/** Result list with the visible (possibly truncated) matches. */
function SearchResultList({
  results,
  shown,
  activeResultIndex,
  resultsLabel,
  onResultSelect,
}: Readonly<{
  results: readonly CphSearchResult[];
  shown: readonly CphSearchResult[];
  activeResultIndex: number;
  resultsLabel: string;
  onResultSelect?: (result: CphSearchResult) => void;
}>) {
  return (
    <GridList
      className="cph-search__list"
      aria-label={resultsLabel}
      items={shown}
      selectionMode="none"
      dependencies={[results, activeResultIndex]}
    >
      {(result) => (
        <SearchResultItem
          result={result}
          selected={results.indexOf(result) === activeResultIndex}
          // Stryker disable next-line ConditionalExpression
          {...(onResultSelect === undefined ? {} : { onResultSelect })}
        />
      )}
    </GridList>
  );
}

/**
 * Presentational search results: count announcement, match navigation, and
 * the hit list. Pure — query→search→navigate wiring lives in the consumer
 * (`CphSearch` for attached use, `CphPdfSearch` for the PDF overlay).
 */
export function CphSearchResults({
  results = EMPTY_RESULTS,
  query = "",
  // Stryker disable next-line StringLiteral
  status = "idle",
  hitCount,
  maxResults = 8,
  activeResultIndex = -1,
  onResultSelect,
  onNext,
  onPrevious,
  nextLabel = "Next match",
  previousLabel = "Previous match",
  // Stryker disable next-line StringLiteral
  resultsLabel = "Search results",
  noResultsMessage,
  busyMessage,
  errorMessage,
}: Readonly<CphSearchResultsProps>) {
  // Stryker disable all
  const visible = query.trim().length > 0 && status !== "idle";
  if (!visible) return null;

  const total = hitCount ?? results.length;
  const shown = results.slice(0, maxResults);
  const failed = status === "error";
  const noHits = !failed && status === "complete" && total <= 0;
  const showList = !failed && !noHits;

  const countText = describeHitCount(status, total, {
    ...(errorMessage === undefined ? {} : { errorMessage }),
    ...(busyMessage === undefined ? {} : { busyMessage }),
    ...(noResultsMessage === undefined ? {} : { noResultsMessage }),
  });

  const atFirst = activeResultIndex <= 0;
  const resultSelectProps = onResultSelect === undefined ? {} : { onResultSelect };
  const atLast = activeResultIndex < 0 || activeResultIndex >= results.length - 1;

  const showNav = Boolean(onNext) && Boolean(onPrevious) && results.length > 0;

  return (
    <div className="cph-search__results" data-status={status}>
      {showNav && onNext && onPrevious ? (
        <MatchNavigation
          onNext={onNext}
          onPrevious={onPrevious}
          atFirst={atFirst}
          atLast={atLast}
          resultsLabel={resultsLabel}
          nextLabel={nextLabel}
          previousLabel={previousLabel}
        />
      ) : null}
      <p className="cph-search__count" role="status" aria-live="polite">
        {countText}
      </p>
      {showList ? (
        <SearchResultList
          results={results}
          shown={shown}
          activeResultIndex={activeResultIndex}
          resultsLabel={resultsLabel}
          {...resultSelectProps}
        />
      ) : null}
    </div>
  );
  // Stryker restore all
}
