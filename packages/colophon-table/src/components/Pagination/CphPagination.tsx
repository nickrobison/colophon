/** @packageDocumentation Table pagination controls. */

import { composeClassName } from "@nickrobison/colophon";
import type { HTMLAttributes, Key } from "react";
import { Button, ListBox, ListBoxItem, Select, SelectValue } from "react-aria-components";

import { formatItemRange } from "../../table/format";
import { PAGE_SIZES, parsePageSizeKey, type PageSize } from "../../table/pageSize";

interface CphPaginationBaseProps extends HTMLAttributes<HTMLDivElement> {
  /** Current page number (1-based). */
  currentPage: number;
  /** Total number of pages. */
  totalPages: number;
  /** Callback when page changes. */
  onPageChange: (page: number) => void;
  /** Current page size. */
  pageSize: PageSize;
  /** Total item count; when supplied renders the range summary. */
  totalItems?: number;
  /** Accessible name for the pagination navigation landmark. Defaults to "Pagination". */
  navLabel?: string;
  /** Text of the previous button. Defaults to "Previous". */
  previousLabel?: string;
  /** Accessible name of the previous button. Defaults to "Previous page". */
  previousPageAriaLabel?: string;
  /** Text of the next button. Defaults to "Next". */
  nextLabel?: string;
  /** Accessible name of the next button. Defaults to "Next page". */
  nextPageAriaLabel?: string;
  /** Formats the current page summary, e.g. "Page 2 of 5". */
  pageLabel?: (currentPage: number, totalPages: number) => string;
  /** Label of the rows-per-page control; the colon is appended. Defaults to "Rows per page". */
  rowsPerPageLabel?: string;
  /** Accessible name of the rows-per-page select. Defaults to "Rows per page". */
  rowsPerPageAriaLabel?: string;
  /** Separator between the item range and the per-page suffix. Defaults to " · ". */
  rangeSeparator?: string;
  /** Formats the per-page suffix, e.g. "12 per page". */
  perPageSuffix?: (pageSize: number) => string;
}

type CphPaginationPageSizeProps =
  | {
      /** Show the Rows per page selector; defaults to true. */
      showPageSizeControl?: true;
      /** Callback when page size changes; required while the selector is shown. */
      onPageSizeChange: (size: PageSize) => void;
    }
  | {
      showPageSizeControl: false;
      /** Not needed while the selector is hidden. */
      onPageSizeChange?: (size: PageSize) => void;
    };

export type CphPaginationProps = Readonly<CphPaginationBaseProps & CphPaginationPageSizeProps>;

const defaultPageLabel = (currentPage: number, totalPages: number): string =>
  `Page ${currentPage} of ${totalPages}`;

const defaultPerPageSuffix = (pageSize: number): string => `${pageSize} per page`;

export function CphPagination({
  currentPage,
  totalPages,
  onPageChange,
  pageSize,
  onPageSizeChange,
  totalItems,
  showPageSizeControl = true,
  navLabel = "Pagination",
  previousLabel = "Previous",
  previousPageAriaLabel = "Previous page",
  nextLabel = "Next",
  nextPageAriaLabel = "Next page",
  pageLabel = defaultPageLabel,
  rowsPerPageLabel = "Rows per page",
  rowsPerPageAriaLabel = "Rows per page",
  rangeSeparator = " · ",
  perPageSuffix = defaultPerPageSuffix,
  className,
  ...props
}: Readonly<CphPaginationProps>) {
  const handlePageSizeChange = (value: Key | null) => {
    const next = parsePageSizeKey(value);
    if (next !== undefined) {
      onPageSizeChange?.(next);
    }
  };

  const rootClassName = composeClassName("cph-table__pagination", className);

  const rangeText =
    totalItems === undefined
      ? undefined
      : `${formatItemRange(currentPage, pageSize, totalItems)}${rangeSeparator}${perPageSuffix(pageSize)}`;

  return (
    <div {...props} className={rootClassName} data-cph-table="pagination" data-testid="pagination">
      {rangeText !== undefined && (
        <span className="cph-table__pagination-range" aria-live="polite">
          {rangeText}
        </span>
      )}
      <nav aria-label={navLabel}>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--cph-space-4)" }}>
          <Button
            onPress={() => onPageChange(Math.max(1, currentPage - 1))}
            isDisabled={currentPage <= 1}
            className="cph-table__pagination-btn"
            aria-label={previousPageAriaLabel}
          >
            {previousLabel}
          </Button>
          <span className="cph-table__pagination-page" aria-live="polite">
            {pageLabel(currentPage, totalPages)}
          </span>
          <Button
            onPress={() => onPageChange(Math.min(totalPages, currentPage + 1))}
            isDisabled={currentPage >= totalPages}
            className="cph-table__pagination-btn"
            aria-label={nextPageAriaLabel}
          >
            {nextLabel}
          </Button>
        </div>
        {showPageSizeControl && (
          <div style={{ display: "flex", alignItems: "center", gap: "var(--cph-space-2)" }}>
            <span className="cph-table__pagination-label">{rowsPerPageLabel + ":"}</span>
            <Select
              value={String(pageSize)}
              onChange={handlePageSizeChange}
              className={composeClassName("cph-table__pagination-select", undefined)}
              aria-label={rowsPerPageAriaLabel}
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
