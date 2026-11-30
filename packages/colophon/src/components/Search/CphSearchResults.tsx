import { ChevronDown, ChevronUp } from "lucide-react";
import type { ReactNode } from "react";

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
  disabled?: boolean | undefined;
}

export interface CphSearchResultsProps {
  results?: readonly CphSearchResult[] | undefined;
  query?: string | undefined;
  status?: CphSearchStatus | undefined;
  hitCount?: number | undefined;
  maxResults?: number | undefined;
  activeResultIndex?: number | undefined;
  onResultSelect?: ((result: CphSearchResult) => void) | undefined;
  onActiveResultIndexChange?: ((index: number) => void) | undefined;
  onNext?: (() => void) | undefined;
  onPrevious?: (() => void) | undefined;
  nextLabel?: string | undefined;
  previousLabel?: string | undefined;
  resultsLabel?: string | undefined;
  noResultsMessage?: string | undefined;
  busyMessage?: string | undefined;
  errorMessage?: string | undefined;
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

/**
 * Presentational search results: count announcement, match navigation, and
 * the hit list. Pure — query→search→navigate wiring lives in the consumer
 * (`CphSearch` for attached use, `CphPdfSearch` for the PDF overlay).
 */
export function CphSearchResults({
  results = EMPTY_RESULTS,
  query = "",
  status = "idle",
  hitCount,
  maxResults = 8,
  activeResultIndex = -1,
  onResultSelect,
  onNext,
  onPrevious,
  nextLabel = "Next match",
  previousLabel = "Previous match",
  resultsLabel = "Search results",
  noResultsMessage,
  busyMessage,
  errorMessage,
}: CphSearchResultsProps) {
  const visible = query.trim().length > 0 && status !== "idle";
  if (!visible) return null;

  const total = hitCount ?? results.length;
  const shown = results.slice(0, maxResults);
  const failed = status === "error";
  const searching = status === "searching";
  const noHits = !failed && status === "complete" && total <= 0;

  const countText = failed
    ? (errorMessage ?? "Search failed.")
    : searching
      ? (busyMessage ?? "Searching…")
      : noHits
        ? (noResultsMessage ?? "No results found.")
        : `${total} ${total === 1 ? "result" : "results"}`;

  const atFirst = activeResultIndex <= 0;
  const atLast = activeResultIndex < 0 || activeResultIndex >= results.length - 1;

  const showNav = Boolean(onNext) && Boolean(onPrevious) && results.length > 0;

  return (
    <div className="cph-search__results" data-status={status}>
      {showNav && onNext && onPrevious ? (
        <div className="cph-search__nav" role="group" aria-label={resultsLabel}>
          <CphButton
            variant="nav"
            isDisabled={atFirst}
            onPress={onPrevious}
            aria-label={previousLabel}
          >
            <ChevronUp size={16} aria-hidden={true} />
          </CphButton>
          <CphButton variant="nav" isDisabled={atLast} onPress={onNext} aria-label={nextLabel}>
            <ChevronDown size={16} aria-hidden={true} />
          </CphButton>
        </div>
      ) : null}
      <p className="cph-search__count" role="status" aria-live="polite">
        {countText}
      </p>
      {failed ? null : noHits ? null : (
        // eslint-disable-next-line jsx-a11y/no-noninteractive-element-to-interactive-role
        <ul className="cph-search__list" role="listbox" aria-label={resultsLabel}>
          {shown.map((result, _shownIndex) => {
            const index = results.indexOf(result);
            const selected = index === activeResultIndex;
            return (
              <li
                key={result.id}
                // eslint-disable-next-line jsx-a11y/no-noninteractive-element-to-interactive-role
                role="option"
                aria-selected={selected}
                aria-disabled={result.disabled ?? false}
              >
                <CphButton
                  variant="nav"
                  isDisabled={result.disabled ?? false}
                  onPress={() => {
                    onResultSelect?.(result);
                  }}
                  className={["cph-search__result", selected ? "cph-search__result--active" : ""]
                    .filter(Boolean)
                    .join(" ")}
                  aria-current={selected ? "true" : "false"}
                >
                  <span className="cph-search__result-label">{result.label}</span>
                  {renderExcerpt(result.excerpt)}
                  {result.meta ? (
                    <span className="cph-search__result-meta">{result.meta}</span>
                  ) : null}
                </CphButton>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
