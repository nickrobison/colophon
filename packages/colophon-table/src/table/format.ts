const NUMBER_FORMAT = new Intl.NumberFormat("en-US");

/** Formats an integer count with locale grouping, e.g. `1,280`. */
export function formatNumber(value: number): string {
  return NUMBER_FORMAT.format(value);
}

/** Inclusive 1-based range of items shown on the current page. */
export interface ItemRange {
  readonly start: number;
  readonly end: number;
  readonly total: number;
}

/**
 * Resolves the inclusive item range for a page, or `null` when the set is
 * empty. Pages before the first or past the end clamp to the available items.
 */
export function getItemRange(
  currentPage: number,
  pageSize: number,
  totalItems: number,
): ItemRange | null {
  const total = Math.max(0, totalItems);
  if (total === 0) return null;
  const page = Math.max(1, currentPage);
  return {
    start: Math.min((page - 1) * pageSize + 1, total),
    end: Math.min(page * pageSize, total),
    total,
  };
}

/** Formats a page's item range, collapsing a single item to `N of total`. */
export function formatItemRange(currentPage: number, pageSize: number, totalItems: number): string {
  const range = getItemRange(currentPage, pageSize, totalItems);
  if (range === null) return "0 of 0";
  const span =
    range.start === range.end
      ? formatNumber(range.start)
      : `${formatNumber(range.start)}–${formatNumber(range.end)}`;
  return `${span} of ${formatNumber(range.total)}`;
}
