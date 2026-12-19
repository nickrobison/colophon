/** @packageDocumentation Table pagination controls. */

import type { HTMLAttributes, Key } from "react";
import { Button, ListBox, ListBoxItem, Select, SelectValue } from "react-aria-components";

import { PAGE_SIZES, parsePageSizeKey, type PageSize } from "../../table/pageSize";
import { composeClassName } from "../../utils/composeClassName";

export interface CphPaginationProps extends HTMLAttributes<HTMLDivElement> {
  /** Current page number (1-based). */
  currentPage: number;
  /** Total number of pages. */
  totalPages: number;
  /** Callback when page changes. */
  onPageChange: (page: number) => void;
  /** Current page size. */
  pageSize: PageSize;
  /** Callback when page size changes. */
  onPageSizeChange: (size: PageSize) => void;
  /** Total item count; when supplied renders the range summary. */
  totalItems?: number;
  /** Show the Rows per page selector; defaults to true. */
  showPageSizeControl?: boolean;
}

const NUMBER_FORMAT = new Intl.NumberFormat("en-US");

function formatNumber(value: number): string {
  return NUMBER_FORMAT.format(value);
}

export function CphPagination({
  currentPage,
  totalPages,
  onPageChange,
  pageSize,
  onPageSizeChange,
  totalItems,
  showPageSizeControl = true,
  className,
  ...props
}: Readonly<CphPaginationProps>) {
  const handlePageSizeChange = (value: Key | null) => {
    const next = parsePageSizeKey(value);
    if (next !== undefined) {
      onPageSizeChange(next);
    }
  };

  // For native elements, composeClassName may return a function (render-props callback).
  // We need to resolve it to a string for native DOM elements.
  const rootClassName = (() => {
    const composed = composeClassName("cph-table__pagination", className);
    return typeof composed === "function" ? composed({ defaultClassName: undefined }) : composed;
  })();

  const safeTotal = totalItems === undefined ? undefined : Math.max(0, totalItems);
  const rangeStart =
    safeTotal === undefined || safeTotal === 0
      ? 0
      : Math.min((currentPage - 1) * pageSize + 1, safeTotal);
  const rangeEnd = safeTotal === undefined ? 0 : Math.min(currentPage * pageSize, safeTotal);
  const rangeText =
    safeTotal === undefined
      ? undefined
      : `${safeTotal === 0 ? "0" : `${formatNumber(rangeStart)}–${formatNumber(rangeEnd)}`} of ${formatNumber(safeTotal)} · ${pageSize} per page`;

  return (
    <div {...props} className={rootClassName} data-cph-table="pagination" data-testid="pagination">
      {rangeText !== undefined && (
        <span className="cph-table__pagination-range" aria-live="polite">
          {rangeText}
        </span>
      )}
      <nav aria-label="Pagination">
        <div style={{ display: "flex", alignItems: "center", gap: "var(--cph-space-4)" }}>
          <Button
            onPress={() => onPageChange(Math.max(1, currentPage - 1))}
            isDisabled={currentPage <= 1}
            className="cph-table__pagination-btn"
            aria-label="Previous page"
          >
            Previous
          </Button>
          <span className="cph-table__pagination-page" aria-live="polite">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            onPress={() => onPageChange(Math.min(totalPages, currentPage + 1))}
            isDisabled={currentPage >= totalPages}
            className="cph-table__pagination-btn"
            aria-label="Next page"
          >
            Next
          </Button>
        </div>
        {showPageSizeControl && (
          <div style={{ display: "flex", alignItems: "center", gap: "var(--cph-space-2)" }}>
            <span className="cph-table__pagination-label">Rows per page:</span>
            <Select
              value={String(pageSize)}
              onChange={handlePageSizeChange}
              className={composeClassName("cph-table__pagination-select", undefined)}
              aria-label="Rows per page"
            >
              <Button className="cph-table__pagination-select-btn" slot="label">
                <SelectValue>
                  {({ selectedText, defaultChildren }) => selectedText ?? defaultChildren}
                </SelectValue>
              </Button>
              <ListBox>
                {PAGE_SIZES.map((size) => (
                  <ListBoxItem key={size} id={String(size)} textValue={String(size)}>
                    {size}
                  </ListBoxItem>
                ))}
              </ListBox>
            </Select>
          </div>
        )}
      </nav>
    </div>
  );
}
