import { CphButton } from "@nickrobison/colophon";
import type { ReactElement, ReactNode } from "react";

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
  /** Plural item noun, e.g. "sources" or "rows". Defaults to "rows". */
  itemLabel?: string;
  /** Optional override for the loading message. */
  loadingLabel?: string;
  /** Called when Clear filters is pressed. Rendered only when hasFilters and supplied. */
  onClearFilters?: () => void;
  /** Called when Clear selection is pressed. Rendered only when selectedCount > 0 and supplied. */
  onClearSelection?: () => void;
  /** Quiet interaction hint on the trailing side, e.g. "Click a heading to sort". */
  hint?: ReactNode;
  className?: string;
}

const NUMBER_FORMAT = new Intl.NumberFormat("en-US");

function formatNumber(value: number): string {
  return NUMBER_FORMAT.format(value);
}

function nounFor(count: number, plural: string): string {
  if (count !== 1) {
    return plural;
  }
  return plural.endsWith("s") ? plural.slice(0, -1) : plural;
}

/** Count/selection status bar for a table register. */
export function CphTableStatus({
  count,
  total,
  selectedCount = 0,
  hasFilters = false,
  isLoading = false,
  itemLabel = "rows",
  loadingLabel,
  onClearFilters,
  onClearSelection,
  hint,
  className = "",
}: Readonly<CphTableStatusProps>): ReactElement {
  let countText: string;
  if (isLoading) {
    countText = loadingLabel ?? `Loading ${itemLabel}…`;
  } else if (hasFilters || count !== total) {
    const noun = nounFor(count, itemLabel);
    countText = `${formatNumber(count)} ${noun} of ${formatNumber(total)} total`;
  } else {
    const noun = nounFor(count, itemLabel);
    countText = `${formatNumber(count)} ${noun} in the register`;
  }
  if (!isLoading && selectedCount > 0) {
    countText = `${countText} · ${formatNumber(selectedCount)} selected`;
  }

  return (
    <div className={["cph-table__status", className].filter(Boolean).join(" ")}>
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
          <CphButton variant="text" onPress={onClearFilters}>
            Clear filters
          </CphButton>
        )}
        {onClearSelection !== undefined && selectedCount > 0 && (
          <CphButton variant="text" onPress={onClearSelection}>
            Clear selection
          </CphButton>
        )}
        {hint !== undefined && <span className="cph-table__status-hint">{hint}</span>}
      </div>
    </div>
  );
}
