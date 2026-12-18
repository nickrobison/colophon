/** @packageDocumentation Cursor-based pagination controls for tables. */

import { CphButton } from "@nickrobison/colophon";
import type { HTMLAttributes } from "react";

import { composeClassName } from "../../utils/composeClassName";

export interface CphCursorPaginationProps extends HTMLAttributes<HTMLDivElement> {
  /** Whether a next page exists. */
  hasNextPage?: boolean;
  /** Whether a previous page exists. */
  hasPreviousPage?: boolean;
  /** Cursor marking the start of the next page. */
  startCursor?: string | null;
  /** Cursor marking the end of the next page. */
  endCursor?: string | null;
  /** Called with the next page's start cursor. */
  onNextPage?: (cursor?: string | null) => void;
  /** Called with the previous page's end cursor. */
  onPreviousPage?: (cursor?: string | null) => void;
  /** True while a page fetch is in flight; disables navigation. */
  isLoading?: boolean;
}

/**
 * Cursor-based pagination controls.
 *
 * Renders a `nav` landmark (labelled) with Previous/Next buttons. Callbacks
 * receive the cursor that should be requested next.
 */
export function CphCursorPagination({
  hasNextPage,
  hasPreviousPage,
  startCursor,
  endCursor,
  onNextPage,
  onPreviousPage,
  isLoading,
  className,
  ...props
}: Readonly<CphCursorPaginationProps>) {
  const rootClassName = (() => {
    const composed = composeClassName("cph-table__pagination", className);
    return typeof composed === "function" ? composed({ defaultClassName: undefined }) : composed;
  })();

  return (
    <div
      {...props}
      className={rootClassName}
      data-cph-table="cursor-pagination"
      data-testid="cursor-pagination"
    >
      <nav aria-label="Table pagination">
        <CphButton
          variant="row"
          className="cph-table__pagination-btn"
          isDisabled={!hasPreviousPage || Boolean(isLoading)}
          onPress={() => onPreviousPage?.(startCursor ?? null)}
          aria-label="Previous"
        >
          Previous
        </CphButton>
        <CphButton
          variant="row"
          className="cph-table__pagination-btn"
          isDisabled={!hasNextPage || Boolean(isLoading)}
          onPress={() => onNextPage?.(endCursor ?? null)}
          aria-label="Next"
        >
          Next
        </CphButton>
      </nav>
    </div>
  );
}
