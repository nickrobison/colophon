/** @packageDocumentation Simple generic sortable/selectable data table. */

import type {
  ColumnDef,
  Row,
  RowData,
  RowSelectionState,
  SortingState,
  TableState,
} from "@tanstack/react-table";
import type { ReactNode } from "react";
import type { Selection, SortDescriptor } from "react-aria-components";

import { cphColumnHelper, type CphColumnMeta } from "../../table/column";
import type { CphTableFeatures } from "../../table/features";
import { toCellText } from "../../table/text";
import { useCphTable } from "../../table/useCphTable";
import type { StateSlice } from "../../table/useCphTableState";
import { CphTableEmpty } from "../CphTableEmpty";
import { CphDataTable } from "../DataTable/CphDataTable";
import {
  CphCursorPagination,
  type CphCursorPaginationProps,
} from "../Pagination/CphCursorPagination";
import { CphTableHead, type CphTableHeadSelectAll } from "../TableHead/CphTableHead";
import { Cell } from "../TableRow/Cell";
import { CphTableRow } from "../TableRow/CphTableRow";

/** Stable column id for the internal selection column. */
const SELECT_COLUMN_ID = "__selection__";

/**
 * Column definition for {@link CphSimpleTable}.
 *
 * Presentation-only: the sort key comes from `sortValue` (falling back to
 * `accessor`), and display values come from `accessor`.
 */
export interface CphSimpleTableColumn<T> {
  /** Stable column id, also used as the sort key. */
  id: string;
  /** Header content. */
  header: ReactNode;
  /** Cell display value. */
  accessor?: (row: T) => ReactNode;
  /**
   * Sort key; falls back to `accessor`. Non-scalar display values should
   * provide this (e.g. a primitive extracted from the displayed value).
   */
  sortValue?: (row: T) => string | number | boolean | null | undefined;
  /** Whether this column can be sorted. Defaults to true when sortValue/accessor exists. */
  allowsSorting?: boolean;
  /** Text alignment for header and cells. */
  align?: "left" | "right";
  /** Escape hatch for column presentation (e.g. widthClass) not modeled here. */
  meta?: CphColumnMeta;
}

export interface CphSimpleTableProps<T extends { id: string | number }> {
  /** Accessible name for the table. */
  "aria-label"?: string;
  /** Column definitions. */
  columns: CphSimpleTableColumn<T>[];
  /** Row data. Each row must have a stable id. */
  rows: T[];
  /** Selection mode. Omit or "none" for a non-selectable table. */
  selectionMode?: "none" | "single" | "multiple";
  /** Controlled selected keys. */
  selectedKeys?: Selection;
  /** Controlled selection change handler. */
  onSelectionChange?: (keys: Selection) => void;
  /** Uncontrolled initial selected keys. */
  defaultSelectedKeys?: Selection;
  /** Controlled sort descriptor. */
  sortDescriptor?: SortDescriptor;
  /** Controlled sort change handler. */
  onSortChange?: (descriptor: SortDescriptor) => void;
  /** Uncontrolled initial sort descriptor. */
  defaultSortDescriptor?: SortDescriptor;
  /** Cursor pagination controls. */
  pagination?: CphCursorPaginationProps;
  /** Optional class name for the outer wrap. */
  className?: string;
}

function selectionToState(
  selection: Selection | undefined,
  rows: { id: string | number }[],
): RowSelectionState {
  const state: RowSelectionState = {};
  if (selection === undefined) {
    return state;
  }
  const ids = selection === "all" ? rows.map((row) => String(row.id)) : [...selection].map(String);
  for (const id of ids) {
    state[id] = true;
  }
  return state;
}

function selectionToKeys(state: RowSelectionState, rows: { id: string | number }[]): Selection {
  const selected = new Set<string>();
  for (const key of Object.keys(state)) {
    if (state[key]) {
      selected.add(key);
    }
  }
  if (rows.length > 0) {
    const allSelected =
      selected.size > 0 &&
      [...new Set(rows.map((row) => String(row.id)))].every((id) => selected.has(id));
    if (allSelected) {
      return "all";
    }
  }
  return selected;
}

function paginationSpreadProps(
  pagination: CphCursorPaginationProps,
): Partial<CphCursorPaginationProps> {
  const props: Partial<CphCursorPaginationProps> = {};
  if (pagination.hasNextPage !== undefined) {
    props.hasNextPage = pagination.hasNextPage;
  }
  if (pagination.hasPreviousPage !== undefined) {
    props.hasPreviousPage = pagination.hasPreviousPage;
  }
  if (pagination.startCursor !== undefined) {
    props.startCursor = pagination.startCursor;
  }
  if (pagination.endCursor !== undefined) {
    props.endCursor = pagination.endCursor;
  }
  if (pagination.isLoading !== undefined) {
    props.isLoading = pagination.isLoading;
  }
  if (pagination.onNextPage !== undefined) {
    props.onNextPage = pagination.onNextPage;
  }
  if (pagination.onPreviousPage !== undefined) {
    props.onPreviousPage = pagination.onPreviousPage;
  }
  return props;
}

/** Maps a sort descriptor to TanStack sorting state. */
function descriptorToSorting(descriptor: SortDescriptor | undefined): SortingState {
  return descriptor === undefined
    ? []
    : [{ id: String(descriptor.column), desc: descriptor.direction === "descending" }];
}

/** Builds the sorting state slice, honoring controlled vs uncontrolled mode. */
function buildSortingSlice(
  isControlled: boolean,
  sortDescriptor: SortDescriptor | undefined,
  defaultSortDescriptor: SortDescriptor | undefined,
  onSortChange: ((descriptor: SortDescriptor) => void) | undefined,
): StateSlice<SortingState> {
  if (!isControlled) {
    return { controlled: false, initialValue: descriptorToSorting(defaultSortDescriptor) };
  }
  const value = descriptorToSorting(sortDescriptor);
  return {
    controlled: true,
    value,
    onChange: (updater) => {
      const next = typeof updater === "function" ? updater(value) : updater;
      const nextDescriptor: SortDescriptor | undefined = next[0]
        ? { column: next[0].id, direction: next[0].desc ? "descending" : "ascending" }
        : undefined;
      if (nextDescriptor) {
        onSortChange?.(nextDescriptor);
      }
    },
  };
}

/** Builds the row-selection state slice, honoring controlled vs uncontrolled mode. */
function buildSelectionSlice<T extends { id: string | number }>(
  isControlled: boolean,
  selectedKeys: Selection | undefined,
  defaultSelectedKeys: Selection | undefined,
  rows: T[],
  onSelectionChange: ((keys: Selection) => void) | undefined,
): StateSlice<RowSelectionState> {
  if (!isControlled) {
    return { controlled: false, initialValue: selectionToState(defaultSelectedKeys, rows) };
  }
  const value = selectionToState(selectedKeys, rows);
  return {
    controlled: true,
    value,
    onChange: (updater) => {
      const next = typeof updater === "function" ? updater(value) : updater;
      onSelectionChange?.(selectionToKeys(next, rows));
    },
  };
}

/** Builds TanStack column definitions from the presentation-only column list. */
function buildTanstackColumns<T extends RowData>(
  columns: readonly CphSimpleTableColumn<T>[],
  isSelectionEnabled: boolean,
): ColumnDef<CphTableFeatures, T, unknown>[] {
  const helper = cphColumnHelper<T>();
  const built: ColumnDef<CphTableFeatures, T, unknown>[] = [];

  if (isSelectionEnabled) {
    built.push(
      helper.display({ id: SELECT_COLUMN_ID, header: "", meta: { widthClass: "select" } }),
    );
  }

  for (const column of columns) {
    const sortable = column.allowsSorting ?? Boolean(column.sortValue ?? column.accessor);
    const meta: CphColumnMeta = {
      ...(column.align ? { align: column.align } : undefined),
      ...(column.meta ?? undefined),
    };

    if (!sortable) {
      built.push(helper.display({ id: column.id, header: toCellText(column.header), meta }));
      continue;
    }

    const accessorFn = (row: T): unknown => (column.sortValue ?? column.accessor)?.(row);

    built.push(
      helper.accessor(accessorFn, {
        id: column.id,
        header: toCellText(column.header),
        enableSorting: true,
        meta,
      }),
    );
  }

  return built;
}

/** Whether the pagination config exposes any control or cursor field. */
function hasPaginationControls(pagination: CphCursorPaginationProps | undefined): boolean {
  if (pagination === undefined) {
    return false;
  }
  return (
    pagination.onNextPage !== undefined ||
    pagination.onPreviousPage !== undefined ||
    pagination.hasNextPage !== undefined ||
    pagination.hasPreviousPage !== undefined ||
    pagination.startCursor !== undefined ||
    pagination.endCursor !== undefined
  );
}

/** Composes the simple table's wrapper class. */
function dataTableClassName(className: string | undefined): string {
  return className === undefined || className === ""
    ? "cph-table-simple"
    : `cph-table-simple ${className}`;
}

/** Builds the select-all header control when selection is enabled. */
function buildSelectAll(
  table: {
    getIsAllRowsSelected: () => boolean;
    getIsSomeRowsSelected: () => boolean;
    toggleAllRowsSelected: (checked: boolean) => void;
  },
  isSelectionEnabled: boolean,
): CphTableHeadSelectAll | undefined {
  if (!isSelectionEnabled) {
    return undefined;
  }
  const allSelected = table.getIsAllRowsSelected();
  const someSelected = table.getIsSomeRowsSelected();
  return {
    columnId: SELECT_COLUMN_ID,
    checked: allSelected,
    indeterminate: someSelected && !allSelected,
    onChange: (checked) => table.toggleAllRowsSelected(checked),
  };
}

/** Renders the column cells for one row. */
function SimpleTableCells<T>({
  row,
  columns,
}: Readonly<{ row: T; columns: readonly CphSimpleTableColumn<T>[] }>) {
  return (
    <>
      {columns.map((column) => {
        const value: ReactNode = column.accessor
          ? column.accessor(row)
          : ((row as Record<string, unknown>)[column.id] as ReactNode);
        return (
          <Cell
            key={column.id}
            columnId={column.id}
            {...(column.meta?.numeric === undefined ? {} : { numeric: column.meta.numeric })}
            {...(column.align === undefined ? {} : { align: column.align })}
          >
            {value}
          </Cell>
        );
      })}
    </>
  );
}

/** One table row, including the optional selection checkbox. */
function SimpleTableRow<T extends RowData & { id: string | number }>({
  row,
  columns,
  isSelectionEnabled,
}: Readonly<{
  row: Row<CphTableFeatures, T>;
  columns: readonly CphSimpleTableColumn<T>[];
  isSelectionEnabled: boolean;
}>) {
  const isRowSelected = row.getIsSelected();
  return (
    <CphTableRow className="cph-table__row" data-selected={isRowSelected ? "true" : undefined}>
      {isSelectionEnabled ? (
        <Cell className="cph-table__selection-cell">
          <input
            type="checkbox"
            className="cph-table__checkbox"
            aria-label={`Select row ${row.id}`}
            checked={isRowSelected}
            onChange={() => row.toggleSelected()}
          />
        </Cell>
      ) : null}
      <SimpleTableCells row={row.original} columns={columns} />
    </CphTableRow>
  );
}

/** Renders the table body, or the empty state when there are no rows. */
function SimpleTableBody<T extends RowData & { id: string | number }>({
  rows,
  columns,
  isSelectionEnabled,
}: Readonly<{
  rows: readonly Row<CphTableFeatures, T>[];
  columns: readonly CphSimpleTableColumn<T>[];
  isSelectionEnabled: boolean;
}>) {
  if (rows.length === 0) {
    return (
      <CphTableEmpty
        message="No results"
        visibleColumnCount={columns.length + (isSelectionEnabled ? 1 : 0)}
      />
    );
  }
  return (
    <tbody>
      {rows.map((row) => (
        <SimpleTableRow
          key={row.id}
          row={row}
          columns={columns}
          isSelectionEnabled={isSelectionEnabled}
        />
      ))}
    </tbody>
  );
}

/**
 * Generic simple data table: consumer-supplied columns/rows with TanStack
 * sorting, checkbox selection, and cursor pagination — rendered through the
 * package's existing plain-HTML table primitives.
 *
 * Sorting follows a two-state ascending/descending cycle (unsorted → ascending
 * → descending → …) and is never removable once a column has been sorted.
 */
export function CphSimpleTable<T extends { id: string | number }>({
  "aria-label": ariaLabel,
  columns,
  rows,
  selectionMode = "none",
  selectedKeys,
  onSelectionChange,
  defaultSelectedKeys,
  sortDescriptor,
  onSortChange,
  defaultSortDescriptor,
  pagination,
  className,
}: Readonly<CphSimpleTableProps<T>>) {
  const isSelectionEnabled = selectionMode !== "none";
  const isSortControlled = sortDescriptor !== undefined || onSortChange !== undefined;
  const isSelectionControlled = selectedKeys !== undefined || onSelectionChange !== undefined;

  const table = useCphTable<T, TableState<CphTableFeatures>>({
    data: rows,
    columns: buildTanstackColumns(columns, isSelectionEnabled),
    getRowId: (row) => String(row.id),
    enableSortingRemoval: false,
    ...(selectionMode === "single" ? { enableMultiRowSelection: false } : {}),
    sorting: buildSortingSlice(
      isSortControlled,
      sortDescriptor,
      defaultSortDescriptor,
      onSortChange,
    ),
    rowSelection: buildSelectionSlice(
      isSelectionControlled,
      selectedKeys,
      defaultSelectedKeys,
      rows,
      onSelectionChange,
    ),
  });

  const renderedRows = table.getRowModel().rows;
  const selectAll = buildSelectAll(table, isSelectionEnabled);

  const dataTableProps = {
    table,
    showSummary: false,
    className: dataTableClassName(className),
    ...(ariaLabel !== undefined ? { tableLabel: ariaLabel } : {}),
  };

  return (
    <>
      <CphDataTable {...dataTableProps}>
        <CphTableHead table={table} {...(selectAll === undefined ? {} : { selectAll })} />
        <SimpleTableBody
          rows={renderedRows}
          columns={columns}
          isSelectionEnabled={isSelectionEnabled}
        />
      </CphDataTable>
      {hasPaginationControls(pagination) && pagination ? (
        <CphCursorPagination {...paginationSpreadProps(pagination)} />
      ) : null}
    </>
  );
}
