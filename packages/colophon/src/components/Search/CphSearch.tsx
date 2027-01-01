import { useDebouncer } from "@tanstack/react-pacer";
import { Search } from "lucide-react";
import type { Duration } from "luxon";
import {
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import { Button, Input, SearchField } from "react-aria-components";

import { composeClassName } from "../../utils/composeClassName";
import { CphSearchResults, type CphSearchResult, type CphSearchStatus } from "./CphSearchResults";

export interface CphSearchHandle {
  /**
   * Schedule `onDebouncedQueryChange` for the current query using the
   * configured debounce. Use for an initial programmatic query or after
   * external search options change.
   */
  scheduleDebouncedQueryChange: () => void;
}

export interface CphSearchProps {
  /** Accessible label; default `"Search"`. */
  label?: string;
  /** Input placeholder; default `"Search concepts, sources, people…"`. */
  placeholder?: string;
  /** Display mode: inline field (default) or collapsed trigger that expands on press. */
  variant?: "inline" | "trigger";
  /**
   * Accessible name for the collapsed trigger. Omit to use the visible
   * placeholder text so the name matches what is on screen.
   */
  triggerLabel?: string;
  /**
   * Decorative shortcut hint shown on the collapsed trigger, e.g. `"⌘ K"`.
   * Display only — the consumer registers the actual keyboard shortcut.
   */
  shortcut?: ReactNode;
  /** Controlled current query; omit for uncontrolled (internal state). */
  query?: string;
  /** Uncontrolled initial query. */
  defaultQuery?: string;
  /** Fired on every query change. */
  onQueryChange?: (value: string) => void;
  /** Debounce delay for `onDebouncedQueryChange`; default 150ms, zero disables. */
  debounce?: Duration;
  /**
   * Fired after query changes settle for `debounce`. Clearing the query fires
   * immediately and cancels a pending call. Does not fire for the initial
   * query on mount; call `ref.scheduleDebouncedQueryChange()` for that.
   */
  onDebouncedQueryChange?: (value: string) => void;
  /**
   * Imperative handle for scheduling the debounced callback when external
   * search options change, or for an initial programmatic query.
   */
  ref?: Ref<CphSearchHandle>;
  /** Fired on submit with the current query. */
  onSubmit?: (value: string) => void;
  /** Fired when the clear affordance is used. */
  onClear?: () => void;
  disabled?: boolean;
  className?: string;
  /** Matches to render; omitted/empty hides the results region. */
  results?: readonly CphSearchResult[];
  /** `"attached"` renders results inside the field container (default);
   *  `"external"` leaves placement to the consumer via `CphSearchResults`. */
  resultsPlacement?: "attached" | "external";
  /** Maximum results rendered; default `8`. */
  maxResults?: number;
  /** Active match index (into the full results array, `-1` = none). */
  activeResultIndex?: number;
  onActiveResultIndexChange?: (index: number) => void;
  onResultSelect?: (result: CphSearchResult) => void;
  /** Whether match navigation affordances render; default `false`. */
  showMatchNavigation?: boolean;
  onNextResult?: () => void;
  onPreviousResult?: () => void;
  status?: CphSearchStatus;
  errorMessage?: string;
  noResultsMessage?: string;
  busyMessage?: string;
  clearLabel?: string;
  resultsLabel?: string;
}

const DEFAULT_PLACEHOLDER = "Search concepts, sources, people…";
const DEFAULT_DEBOUNCE_MS = 150;

/** Convert a Luxon Duration to a non-negative Pacer wait in milliseconds. */
function durationToWaitMs(duration: Duration | undefined): number {
  if (duration === undefined) {
    return DEFAULT_DEBOUNCE_MS;
  }
  const waitMs = duration.toMillis();
  return Number.isFinite(waitMs) && waitMs > 0 ? waitMs : 0;
}

/** Clamp a result index into the valid range for `count` results. */
function clampResultIndex(count: number, index: number): number {
  return Math.min(Math.max(index, 0), count - 1);
}

interface SearchKeyHandlers {
  results: readonly CphSearchResult[] | undefined;
  activeResultIndex: number;
  onActiveResultIndexChange?: (index: number) => void;
  onResultSelect?: (result: CphSearchResult) => void;
}

/** Arrow/Enter navigation for the results list. */
function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>, handlers: SearchKeyHandlers) {
  const { results, activeResultIndex, onActiveResultIndexChange, onResultSelect } = handlers;
  if (!results) {
    return;
  }
  if (event.key === "ArrowDown") {
    event.preventDefault();
    onActiveResultIndexChange?.(clampResultIndex(results.length, activeResultIndex + 1));
    return;
  }
  if (event.key === "ArrowUp") {
    event.preventDefault();
    onActiveResultIndexChange?.(clampResultIndex(results.length, activeResultIndex - 1));
    return;
  }
  if (event.key === "Enter") {
    const target = results[activeResultIndex];
    if (target) {
      event.preventDefault();
      onResultSelect?.(target);
    }
  }
}

/**
 * Colophon search: field + clear + live count + results (attached or
 * external). Presentational only — the consumer owns query state and the
 * search work (see `CphPdfSearch` in `@nickrobison/colophon-pdf`).
 */
export function CphSearch({
  label = "Search",
  placeholder = DEFAULT_PLACEHOLDER,
  variant = "inline",
  triggerLabel,
  shortcut,
  query,
  defaultQuery = "",
  onQueryChange,
  debounce,
  onDebouncedQueryChange,
  ref,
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
  resultsLabel = "Search results",
}: Readonly<CphSearchProps>) {
  const inputId = useId();
  const [internalQuery, setInternalQuery] = useState(() => defaultQuery);
  const currentQuery = query ?? internalQuery;
  const isTrigger = variant === "trigger";
  const [triggerExpanded, setTriggerExpanded] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const hadTriggerOpen = useRef(false);
  const debounceWaitMs = durationToWaitMs(debounce);
  const debouncer = useDebouncer(
    (value: string) => {
      onDebouncedQueryChange?.(value);
    },
    { wait: debounceWaitMs },
  );
  const { cancel, maybeExecute } = debouncer;
  const previousQueryRef = useRef(currentQuery);

  useImperativeHandle(
    ref,
    () => ({
      scheduleDebouncedQueryChange: () => {
        maybeExecute(currentQuery);
      },
    }),
    [currentQuery, maybeExecute],
  );

  useEffect(() => {
    if (previousQueryRef.current === currentQuery) {
      return;
    }
    previousQueryRef.current = currentQuery;
    if (currentQuery.trim().length === 0) {
      cancel();
      onDebouncedQueryChange?.(currentQuery);
      return;
    }
    maybeExecute(currentQuery);
  }, [cancel, currentQuery, maybeExecute, onDebouncedQueryChange]);

  // Inline trigger -> field swap is not a dialog or popover, so there is no
  // React Aria overlay to manage focus. Move focus to the field on expand and
  // back to the trigger on collapse so keyboard users are not left on <body>.
  useEffect(() => {
    if (!isTrigger) {
      return;
    }
    if (triggerExpanded) {
      hadTriggerOpen.current = true;
      inputRef.current?.focus();
    } else if (hadTriggerOpen.current) {
      hadTriggerOpen.current = false;
      triggerRef.current?.focus();
    }
  }, [isTrigger, triggerExpanded]);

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
    if (isTrigger && event.key === "Escape") {
      // While results are showing, the first Escape clears the query and keeps
      // the field open; only a second Escape collapses the trigger.
      if (showResults) {
        return;
      }
      event.preventDefault();
      setTriggerExpanded(false);
      return;
    }
    handleSearchKeyDown(event, {
      results,
      activeResultIndex,
      ...(onActiveResultIndexChange ? { onActiveResultIndexChange } : {}),
      ...(onResultSelect ? { onResultSelect } : {}),
    });
  };

  const handleClear = () => {
    cancel();
    setQuery("");
    onClear?.();
  };

  const handleSubmit = (value: string) => {
    onSubmit?.(value);
  };

  if (isTrigger && !triggerExpanded) {
    return (
      <div className={composeClassName("cph-search cph-search--trigger", className)}>
        <Button
          ref={triggerRef}
          {...(triggerLabel !== undefined ? { "aria-label": triggerLabel } : {})}
          className="cph-search__trigger"
          isDisabled={disabled}
          onPress={() => setTriggerExpanded(true)}
        >
          <Search size={16} aria-hidden="true" />
          <span className="cph-search__trigger-text">{placeholder}</span>
          {shortcut !== undefined && (
            <kbd aria-hidden="true" className="cph-search__shortcut">
              {shortcut}
            </kbd>
          )}
        </Button>
      </div>
    );
  }

  return (
    <div className={composeClassName("cph-search", className)}>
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
          ref={inputRef}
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
          {...(onResultSelect ? { onResultSelect } : {})}
          {...(onActiveResultIndexChange ? { onActiveResultIndexChange } : {})}
          {...(showMatchNavigation && onNextResult ? { onNext: onNextResult } : {})}
          {...(showMatchNavigation && onPreviousResult ? { onPrevious: onPreviousResult } : {})}
          resultsLabel={resultsLabel}
          {...(noResultsMessage !== undefined ? { noResultsMessage } : {})}
          {...(busyMessage !== undefined ? { busyMessage } : {})}
          {...(errorMessage !== undefined ? { errorMessage } : {})}
        />
      ) : null}
    </div>
  );
}
