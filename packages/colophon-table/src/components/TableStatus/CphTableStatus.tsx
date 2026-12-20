import { CphButton, composeClassName } from "@nickrobison/colophon";
import type { ReactElement, ReactNode } from "react";

import { formatNumber } from "../../table/format";

export interface CphTableStatusProps {
  /** Number of rows in the current filtered view. */
  count: number;
  /** Total row count before filters. */
  total: number;
  /** Selected row count; appends a selection summary when positive. */
  selectedCount?: number;
  /** Whether filters are active; switches to "of N total" copy and shows Clear filters. */
  hasFilters?: boolean;
  /** Show loading copy instead of counts. */
  isLoading?: boolean;
  /** Singular item noun used when `count` is 1, e.g. "source". Defaults to "row". */
  itemSingular?: string;
  /** Plural item noun, e.g. "sources". Defaults to "rows". */
  itemPlural?: string;
  /** Optional override for the loading message instead of `Loading <itemPlural>…`. */
  loadingLabel?: string;
  /** Formats the unfiltered count line; defaults to `<count> <noun> in the register`. */
  formatCount?: (count: string, itemLabel: string) => string;
  /** Formats the filtered count line; defaults to `<count> <noun> of <total> total`. */
  formatFilteredCount?: (count: string, total: string, itemLabel: string) => string;
  /** Formats the selection suffix; defaults to `<selected> selected`. */
  formatSelectedCount?: (selected: string) => string;
  /** Label for the clear-filters action; defaults to "Clear filters". */
  clearFiltersLabel?: string;
  /** Label for the clear-selection action; defaults to "Clear selection". */
  clearSelectionLabel?: string;
  /** Called when Clear filters is pressed. Rendered only when hasFilters and supplied. */
  onClearFilters?: () => void;
  /** Called when Clear selection is pressed. Rendered only when selectedCount > 0 and supplied. */
  onClearSelection?: () => void;
  /** Quiet interaction hint on the trailing side, e.g. "Click a heading to sort". */
  hint?: ReactNode;
  /** Separator between the count text and the selection summary. Defaults to " · ". */
  countSeparator?: string;
  className?: string;
}

const defaultFormatCount = (count: string, itemLabel: string): string =>
  `${count} ${itemLabel} in the register`;

const defaultFormatFilteredCount = (count: string, total: string, itemLabel: string): string =>
  `${count} ${itemLabel} of ${total} total`;

const defaultFormatSelectedCount = (selected: string): string => `${selected} selected`;

/** Count/selection status bar for a table register. */
export function CphTableStatus({
  count,
  total,
  selectedCount = 0,
  hasFilters = false,
  isLoading = false,
  itemSingular = "row",
  itemPlural = "rows",
  loadingLabel,
  formatCount = defaultFormatCount,
  formatFilteredCount = defaultFormatFilteredCount,
  formatSelectedCount = defaultFormatSelectedCount,
  clearFiltersLabel = "Clear filters",
  clearSelectionLabel = "Clear selection",
  onClearFilters,
  onClearSelection,
  hint,
  countSeparator = " · ",
  className = "",
}: Readonly<CphTableStatusProps>): ReactElement {
  const noun = count === 1 ? itemSingular : itemPlural;
  const formattedCount = formatNumber(count);
  const formattedTotal = formatNumber(total);
  let countText: string;
  if (isLoading) {
    countText = loadingLabel ?? `Loading ${itemPlural}…`;
  } else if (hasFilters || count !== total) {
    countText = formatFilteredCount(formattedCount, formattedTotal, noun);
  } else {
    countText = formatCount(formattedCount, noun);
  }
  if (!isLoading && selectedCount > 0) {
    countText = `${countText}${countSeparator}${formatSelectedCount(formatNumber(selectedCount))}`;
  }

  return (
    <div className={composeClassName("cph-table__status", className)}>
      <span
        className="cph-table__status-count"
        role="status"
        aria-live="polite"
        aria-busy={isLoading || undefined}
      >
        {countText}
      </span>
      <div className="cph-table__status-actions">
        {onClearFilters !== undefined && hasFilters && (
          <CphButton variant="text" className="cph-table__status-action" onPress={onClearFilters}>
            {clearFiltersLabel}
          </CphButton>
        )}
        {onClearSelection !== undefined && selectedCount > 0 && (
          <CphButton variant="text" className="cph-table__status-action" onPress={onClearSelection}>
            {clearSelectionLabel}
          </CphButton>
        )}
        {hint !== undefined && <span className="cph-table__status-hint">{hint}</span>}
      </div>
    </div>
  );
}
