/** @packageDocumentation Individual header cell with sorting, pinning, and selection. */

import type { ColumnPinningPosition } from "@tanstack/react-table";
import { useRef, useEffect, type ReactNode } from "react";

import { pinnedCellStyle, usePinnedOffset } from "../DataTable/pinnedOffsets";

/** Minimal header interface for HeaderCell — only the properties/methods we actually use. */
export interface HeaderCellHeader {
  id: string;
  isPlaceholder: boolean;
  placeholderId?: string;
}

/** Sort direction tracked by the table: "asc", "desc", or undefined for unsorted. */
type SortDirection = "asc" | "desc" | undefined;

/** Minimal column interface for HeaderCell — only the methods we actually call. */
export interface HeaderCellColumn {
  getCanSort: () => boolean;
  getIsSorted: () => boolean | "asc" | "desc";
  getSortIndex: () => number;
  getIsPinned: () => ColumnPinningPosition;
  getCanPin: () => boolean;
  getIsLastColumn: (position?: ColumnPinningPosition | "center") => boolean;
  toggleSorting: () => void;
  pin: (position: ColumnPinningPosition) => void;
}

export interface HeaderCellProps {
  /** The TanStack header instance (minimal shape). */
  header: HeaderCellHeader;
  /** The TanStack column instance (minimal shape). */
  column: HeaderCellColumn;
  /** Whether this column can be sorted. */
  canSort: boolean;
  /** Current sort direction: "asc", "desc", or undefined for unsorted. */
  sortDirection: SortDirection;
  /** Pin state: "start", "end", or undefined. */
  pinned: "start" | "end" | false | undefined;
  /** Whether this column can be pinned. */
  canPin: boolean;
  /** Whether this is the last start-pinned column. */
  isLastPinned: boolean;
  /** Optional select-all checkbox state. */
  selectAll?: boolean;
  /** Optional indeterminate state for select-all. */
  selectAllIndeterminate?: boolean;
  /**
   * Called when the select-all checkbox is toggled. When omitted, the
   * checkbox renders read-only as a status indicator.
   */
  onSelectAllChange?: (selected: boolean) => void;
  /** Column alignment; "right" right-aligns (numeric) the header. */
  align?: "left" | "right";
  /** Header label/content. */
  children: ReactNode;
  /** Additional className (string or React Aria render-props callback). */
  className?: string | ((values: { defaultClassName: string | undefined }) => string);
}

/**
 * Sort arrow glyph only — no words like "ascending" in the arrow.
 */
function SortArrow({ direction }: Readonly<{ direction: SortDirection }>) {
  if (direction === "asc")
    return (
      <span className="cph-table__sort-arrow" aria-hidden="true">
        ▲
      </span>
    );
  if (direction === "desc")
    return (
      <span className="cph-table__sort-arrow" aria-hidden="true">
        ▼
      </span>
    );
  return <span className="cph-table__sort-arrow" aria-hidden="true" />;
}

/**
 * Pin toggle button — calls column.pin('start') / column.pin(false).
 */
function PinToggle({
  column,
  pinned,
  canPin,
}: Readonly<{
  column: HeaderCellColumn;
  pinned: "start" | "end" | false | undefined;
  canPin: boolean;
}>) {
  if (!canPin) return null;

  const isPinned = pinned === "start";
  return (
    <button
      type="button"
      className="cph-table__pin-toggle"
      aria-label={isPinned ? "Unpin column" : "Pin column"}
      aria-pressed={isPinned}
      onClick={() => column.pin(isPinned ? false : "start")}
    >
      {isPinned ? "📌" : "📍"}
    </button>
  );
}

/** Builds the header cell's base class list. */
function headerCellClasses(isPinnedStart: boolean, align: "left" | "right" | undefined): string {
  const classes = ["cph-table__header-cell"];
  if (isPinnedStart) {
    classes.push("cph-table__pinned", "cph-table__pinned-head");
  }
  if (align === "right") {
    // Mirrors Cell: right alignment implies numeric (right + tabular) styling.
    classes.push("cph-table__numeric");
  }
  return classes.join(" ");
}

/** Composes the final class string, supporting React Aria render-prop callbacks. */
function composeHeaderClassName(
  baseClass: string,
  className: HeaderCellProps["className"],
): string {
  if (typeof className === "function") {
    return `${baseClass} ${className({ defaultClassName: undefined })}`;
  }
  return className ? `${baseClass} ${className}` : baseClass;
}

/** Maps a sort direction to the `aria-sort` token (absent when unsorted). */
function ariaSortValue(direction: SortDirection): "ascending" | "descending" | undefined {
  if (direction === "asc") return "ascending";
  if (direction === "desc") return "descending";
  return undefined;
}

/** Select-all checkbox with imperative indeterminate handling. */
function SelectAllCheckbox({
  checked,
  indeterminate,
  onChange,
}: Readonly<{
  checked: boolean;
  indeterminate: boolean | undefined;
  onChange?: (selected: boolean) => void;
}>) {
  const checkboxRef = useRef<HTMLInputElement>(null);

  // React has no indeterminate prop; set it through the DOM node.
  useEffect(() => {
    if (checkboxRef.current && indeterminate !== undefined) {
      checkboxRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  return (
    <input
      ref={checkboxRef}
      type="checkbox"
      className="cph-table__checkbox"
      checked={checked}
      aria-label="Select all rows"
      {...(onChange === undefined
        ? { readOnly: true }
        : { onChange: (event) => onChange(event.target.checked) })}
    />
  );
}

export function HeaderCell({
  header,
  column,
  canSort,
  sortDirection,
  pinned,
  canPin,
  selectAll,
  selectAllIndeterminate,
  onSelectAllChange,
  align,
  children,
  className,
}: Readonly<HeaderCellProps>) {
  const offset = usePinnedOffset(header.id);
  const isPinnedStart = pinned === "start";
  const pinnedStyle = pinnedCellStyle(pinned === false ? undefined : pinned, offset);
  const composedClassName = composeHeaderClassName(
    headerCellClasses(isPinnedStart, align),
    className,
  );

  // aria-sort: ONLY when sorted — "ascending" / "descending".
  // When unsorted the attribute must be ABSENT from the DOM, never "none".
  const ariaSort = ariaSortValue(sortDirection);
  const selectAllChangeProps =
    onSelectAllChange === undefined ? {} : { onChange: onSelectAllChange };

  // For placeholder headers, render empty th
  if (header.isPlaceholder) {
    return (
      <th
        key={header.placeholderId ?? header.id}
        className={composedClassName}
        data-cph-table="placeholder"
      />
    );
  }

  return (
    <th
      className={composedClassName}
      style={pinnedStyle}
      data-cph-table="header-cell"
      data-sort={sortDirection}
      data-pinned={pinned}
      aria-sort={ariaSort}
    >
      <div className="cph-table__header-cell-content">
        {selectAll === undefined ? null : (
          <SelectAllCheckbox
            checked={selectAll}
            indeterminate={selectAllIndeterminate}
            {...selectAllChangeProps}
          />
        )}

        {canSort ? (
          <button
            type="button"
            className="cph-table__sort"
            onClick={() => column.toggleSorting()}
            aria-label={`Sort ${sortDirection === "asc" ? "descending" : "ascending"}`}
          >
            <span className="cph-table__sort-label">{children}</span>
            <SortArrow direction={sortDirection} />
          </button>
        ) : (
          <span className="cph-table__sort-label">{children}</span>
        )}

        <PinToggle column={column} pinned={pinned} canPin={canPin} />
      </div>
    </th>
  );
}
