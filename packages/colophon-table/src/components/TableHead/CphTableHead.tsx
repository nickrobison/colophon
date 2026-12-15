/** @packageDocumentation Table header component rendering TanStack header groups. */

import { FlexRender, type Table, type RowData } from "@tanstack/react-table";
import { type ReactNode } from "react";

import type { CphColumnMeta } from "../../table/column";
import type { CphTableFeatures } from "../../table/features";
import { HeaderCell, type HeaderCellHeader, type HeaderCellColumn } from "./HeaderCell";

/** Props for the optional select-all checkbox rendered in a header cell. */
export interface CphTableHeadSelectAll {
  /** The column id the select-all checkbox belongs to. */
  readonly columnId: string;
  /** Whether every visible row is selected. */
  readonly checked: boolean;
  /** Whether the select-all checkbox should render indeterminate. */
  readonly indeterminate?: boolean;
  /** Called with the next checked state when the checkbox is toggled. */
  readonly onChange: (checked: boolean) => void;
}

export interface CphTableHeadProps<TData extends RowData> {
  /** The TanStack table instance. */
  table: Table<CphTableFeatures, TData>;
  /** Optional additional content (e.g., custom header rows). */
  children?: ReactNode;
  /**
   * Select-all checkbox state for the column with `columnId`.
   *
   * When omitted, or when the resolved header is not the addressed column,
   * no select-all checkbox is rendered.
   */
  selectAll?: CphTableHeadSelectAll;
}

/**
 * Resolve the active sort direction when this column drives the primary sort.
 */
function resolveSortDirection(column: {
  getIsSorted: () => false | "asc" | "desc";
  getSortIndex: () => number;
}): "asc" | "desc" | undefined {
  const direction = column.getIsSorted();
  if (!direction || column.getSortIndex() !== 0) {
    return undefined;
  }
  return direction === "asc" ? "asc" : "desc";
}

/**
 * Renders all header groups from the table instance.
 *
 * Each header group becomes a `<tr>` containing {@link HeaderCell} components
 * for each visible leaf header in that group. The header cells receive their
 * sorting, pinning, and selection state from the TanStack header instance.
 */
export function CphTableHead<TData extends RowData>({
  table,
  children,
  selectAll,
}: Readonly<CphTableHeadProps<TData>>) {
  const headerGroups = table.getHeaderGroups();

  return (
    <thead data-cph-table="thead">
      {headerGroups.map((headerGroup) => (
        <tr key={headerGroup.id} data-cph-table="header-group">
          {headerGroup.headers.map((header) => {
            if (header.isPlaceholder) {
              return <th key={header.placeholderId ?? header.id} data-cph-table="placeholder" />;
            }

            const column = header.column;
            const canSort = column.getCanSort();
            const sortDirection = resolveSortDirection(column);
            const pinned = column.getIsPinned();
            const canPin = column.getCanPin();
            const isLastPinned = pinned === "start" && column.getIsLastColumn("start");
            const columnMeta = (column.columnDef.meta ?? undefined) as CphColumnMeta | undefined;

            // Resolve the select-all checkbox for this header, if any.
            const resolvedSelectAll =
              selectAll?.columnId === column.id && !header.isPlaceholder ? selectAll : undefined;

            // Narrow header/column to minimal interfaces for HeaderCell
            const headerCellHeader: HeaderCellHeader = {
              id: header.id,
              isPlaceholder: header.isPlaceholder,
              ...(header.placeholderId === undefined
                ? {}
                : { placeholderId: header.placeholderId }),
            };
            const headerCellColumn: HeaderCellColumn = {
              getCanSort: column.getCanSort.bind(column),
              getIsSorted: column.getIsSorted.bind(column),
              getSortIndex: column.getSortIndex.bind(column),
              getIsPinned: column.getIsPinned.bind(column),
              getCanPin: column.getCanPin.bind(column),
              getIsLastColumn: column.getIsLastColumn.bind(column),
              toggleSorting: column.toggleSorting.bind(column),
              pin: column.pin.bind(column),
            };

            return (
              <HeaderCell
                key={header.id}
                header={headerCellHeader}
                column={headerCellColumn}
                canSort={canSort}
                sortDirection={sortDirection}
                pinned={pinned}
                canPin={canPin}
                isLastPinned={isLastPinned}
                {...(resolvedSelectAll?.checked === undefined
                  ? {}
                  : { selectAll: resolvedSelectAll.checked })}
                {...(resolvedSelectAll?.indeterminate === undefined
                  ? {}
                  : { selectAllIndeterminate: resolvedSelectAll.indeterminate })}
                {...(resolvedSelectAll?.onChange === undefined
                  ? {}
                  : { onSelectAllChange: resolvedSelectAll.onChange })}
                {...(columnMeta?.align === undefined ? {} : { align: columnMeta.align })}
              >
                <FlexRender header={header} />
              </HeaderCell>
            );
          })}
        </tr>
      ))}
      {children}
    </thead>
  );
}
