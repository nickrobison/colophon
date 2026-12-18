/** @packageDocumentation Per-slice controlled state for TanStack Table v9. */

import { useOptionalCphConfig } from "@nickrobison/colophon-config";
import type {
  SortingState,
  ColumnFiltersState,
  ColumnVisibilityState,
  ColumnPinningState,
  RowSelectionState,
  ExpandedState,
  PaginationState,
  OnChangeFn,
  Updater,
} from "@tanstack/react-table";
import { useState } from "react";

import { DEFAULT_PAGE_SIZE, type PageSize } from "./pageSize";

/**
 * Discriminated union for a single state slice.
 *
 * - Controlled: consumer owns the value and provides an `onChange` callback.
 *   The hook wires them straight through and keeps NO internal copy.
 * - Uncontrolled: hook owns the state internally; `initialValue` seeds it.
 */
type ControlledSlice<T> = {
  readonly controlled: true;
  readonly value: T;
  readonly onChange: OnChangeFn<T>;
};

type UncontrolledSlice<T> = {
  readonly controlled: false;
  readonly initialValue?: T;
};

export type StateSlice<T> = ControlledSlice<T> | UncontrolledSlice<T>;

/** Input options for {@link useCphTableState}. */
export interface UseCphTableStateOptions {
  /** Row sorting state (single-column sort enforced by `enableMultiSort: false`). */
  readonly sorting?: StateSlice<SortingState>;
  /** Column filter state. */
  readonly columnFilters?: StateSlice<ColumnFiltersState>;
  /** Column visibility state. */
  readonly columnVisibility?: StateSlice<ColumnVisibilityState>;
  /** Column pinning state (logical start/end). */
  readonly columnPinning?: StateSlice<ColumnPinningState>;
  /** Row selection state. */
  readonly rowSelection?: StateSlice<RowSelectionState>;
  /** Row expansion state. Single-row expansion is enforced when uncontrolled. */
  readonly expanded?: StateSlice<ExpandedState>;
  /** Pagination state. */
  readonly pagination?: StateSlice<PaginationState>;
}

/**
 * Return type for {@link useCphTableState}.
 *
 * Spread this into `useTable({ features: cphTableFeatures, columns, data, ...useCphTableState(...) })`.
 * Each slice appears exactly once: either in `state` + `onXChange` (controlled) or in `initialState` (uncontrolled).
 */
export interface UseCphTableStateReturn {
  /** Controlled state slices (only includes slices where `controlled: true`). */
  readonly state: Partial<{
    readonly sorting: SortingState;
    readonly columnFilters: ColumnFiltersState;
    readonly columnVisibility: ColumnVisibilityState;
    readonly columnPinning: ColumnPinningState;
    readonly rowSelection: RowSelectionState;
    readonly expanded: ExpandedState;
    readonly pagination: PaginationState;
  }>;
  /** Change callbacks for controlled slices (only included when controlled). */
  readonly onSortingChange?: OnChangeFn<SortingState>;
  readonly onColumnFiltersChange?: OnChangeFn<ColumnFiltersState>;
  readonly onColumnVisibilityChange?: OnChangeFn<ColumnVisibilityState>;
  readonly onColumnPinningChange?: OnChangeFn<ColumnPinningState>;
  readonly onRowSelectionChange?: OnChangeFn<RowSelectionState>;
  readonly onExpandedChange?: OnChangeFn<ExpandedState>;
  readonly onPaginationChange?: OnChangeFn<PaginationState>;
  /** Uncontrolled initial state slices (only includes slices where `controlled: false`). */
  readonly initialState: Partial<{
    readonly sorting: SortingState;
    readonly columnFilters: ColumnFiltersState;
    readonly columnVisibility: ColumnVisibilityState;
    readonly columnPinning: ColumnPinningState;
    readonly rowSelection: RowSelectionState;
    readonly expanded: ExpandedState;
    readonly pagination: PaginationState;
  }>;
}

/** Applies a TanStack updater-or-value argument to the current state. */
function resolveUpdater<T>(current: T, updaterOrValue: Updater<T>): T {
  return typeof updaterOrValue === "function"
    ? (updaterOrValue as (previous: T) => T)(current)
    : updaterOrValue;
}

/** Fully resolved slice: exposed value, change handler, and initial value. */
interface ResolvedSlice<T> {
  readonly value: T;
  readonly onChange: OnChangeFn<T>;
  readonly initialValue: T | undefined;
}

/**
 * Resolves one controlled/uncontrolled slice.
 *
 * Controlled slices yield the consumer's value and handler. Uncontrolled
 * slices own internal state seeded from `initialValue`, falling back to
 * `defaultInitial`.
 */
function useResolvedSlice<T>(
  slice: StateSlice<T> | undefined,
  defaultInitial: T,
): ResolvedSlice<T> {
  const [internalValue, setInternalValue] = useState<T>(() =>
    slice?.controlled === false ? (slice.initialValue ?? defaultInitial) : defaultInitial,
  );

  const internalOnChange: OnChangeFn<T> = (updaterOrValue) => {
    setInternalValue((current) => resolveUpdater(current, updaterOrValue));
  };

  if (slice?.controlled === true) {
    return { value: slice.value, onChange: slice.onChange, initialValue: undefined };
  }

  return {
    value: internalValue,
    onChange: internalOnChange,
    initialValue:
      slice?.controlled === false ? (slice.initialValue ?? defaultInitial) : defaultInitial,
  };
}

/**
 * Normalizes an expansion update so at most one row stays expanded.
 *
 * `true` means "expand all rows" in TanStack; normalize it to collapsed so the
 * single-row guarantee holds no matter how the update arrives.
 */
function collapseToSingleRow(next: ExpandedState): ExpandedState {
  if (next === true) {
    return {};
  }
  if (typeof next !== "object" || next === null) {
    return next;
  }
  const record: Record<string, boolean> = next;
  const expandedKeys = Object.keys(record).filter((key) => record[key]);
  if (expandedKeys.length <= 1) {
    return next;
  }
  const lastKey = expandedKeys.at(-1);
  return lastKey === undefined ? next : { [lastKey]: true };
}

/** Expansion slice: controlled yields to the consumer, uncontrolled enforces one open row. */
function useExpandedSlice(
  slice: StateSlice<ExpandedState> | undefined,
): ResolvedSlice<ExpandedState> {
  const [internalValue, setInternalValue] = useState<ExpandedState>(() =>
    slice?.controlled === false ? (slice.initialValue ?? {}) : {},
  );

  const internalOnChange: OnChangeFn<ExpandedState> = (updaterOrValue) => {
    setInternalValue((current) => collapseToSingleRow(resolveUpdater(current, updaterOrValue)));
  };

  if (slice?.controlled === true) {
    return { value: slice.value, onChange: slice.onChange, initialValue: undefined };
  }

  return {
    value: internalValue,
    onChange: internalOnChange,
    initialValue: slice?.controlled === false ? (slice.initialValue ?? {}) : {},
  };
}

/**
 * Headless table state hook with per-slice controlled/uncontrolled support.
 *
 * Each of the seven state slices independently supports controlled OR uncontrolled use:
 * - Controlled: pass `{ controlled: true, value, onChange }` — hook yields to consumer, no internal state.
 * - Uncontrolled: pass `{ controlled: false, initialValue? }` — hook owns state internally.
 *
 * @example
 * ```tsx
 * // Fully uncontrolled
 * const tableState = useCphTableState({});
 *
 * // Controlled sorting + pagination, rest uncontrolled
 * const tableState = useCphTableState({
 *   sorting: { controlled: true, value: sorting, onChange: setSorting },
 *   pagination: { controlled: true, value: pagination, onChange: setPagination },
 * });
 *
 * // Controlled expansion with single-row enforcement
 * const tableState = useCphTableState({
 *   expanded: { controlled: true, value: expanded, onChange: setExpanded },
 * });
 * ```
 */
export function useCphTableState(options: UseCphTableStateOptions = {}): UseCphTableStateReturn {
  const sortingSlice = useResolvedSlice<SortingState>(options.sorting, []);
  const columnFiltersSlice = useResolvedSlice<ColumnFiltersState>(options.columnFilters, []);
  const columnVisibilitySlice = useResolvedSlice<ColumnVisibilityState>(
    options.columnVisibility,
    {},
  );
  const columnPinningSlice = useResolvedSlice<ColumnPinningState>(options.columnPinning, {
    start: [],
    end: [],
  });
  const rowSelectionSlice = useResolvedSlice<RowSelectionState>(options.rowSelection, {});
  const expandedSlice = useExpandedSlice(options.expanded);
  // Initial page size: the resolved table config value when a config
  // provider is present, else the feature default.
  const config = useOptionalCphConfig();
  const defaultPageSize: PageSize = config?.table.pageSize ?? DEFAULT_PAGE_SIZE;
  const paginationSlice = useResolvedSlice<PaginationState>(options.pagination, {
    pageIndex: 0,
    pageSize: defaultPageSize,
  });

  // Controlled slices expose consumer values; uncontrolled slices expose the
  // hook-owned values so updates through the internal handlers are visible
  // to TanStack on the next render.
  const state = {
    sorting: sortingSlice.value,
    columnFilters: columnFiltersSlice.value,
    columnVisibility: columnVisibilitySlice.value,
    columnPinning: columnPinningSlice.value,
    rowSelection: rowSelectionSlice.value,
    expanded: expandedSlice.value,
    pagination: paginationSlice.value,
  };

  const initialState = {
    ...(sortingSlice.initialValue === undefined ? {} : { sorting: sortingSlice.initialValue }),
    ...(columnFiltersSlice.initialValue === undefined
      ? {}
      : { columnFilters: columnFiltersSlice.initialValue }),
    ...(columnVisibilitySlice.initialValue === undefined
      ? {}
      : { columnVisibility: columnVisibilitySlice.initialValue }),
    ...(columnPinningSlice.initialValue === undefined
      ? {}
      : { columnPinning: columnPinningSlice.initialValue }),
    ...(rowSelectionSlice.initialValue === undefined
      ? {}
      : { rowSelection: rowSelectionSlice.initialValue }),
    ...(expandedSlice.initialValue === undefined ? {} : { expanded: expandedSlice.initialValue }),
    ...(paginationSlice.initialValue === undefined
      ? {}
      : { pagination: paginationSlice.initialValue }),
  };

  return {
    state,
    onSortingChange: sortingSlice.onChange,
    onColumnFiltersChange: columnFiltersSlice.onChange,
    onColumnVisibilityChange: columnVisibilitySlice.onChange,
    onColumnPinningChange: columnPinningSlice.onChange,
    onRowSelectionChange: rowSelectionSlice.onChange,
    onExpandedChange: expandedSlice.onChange,
    onPaginationChange: paginationSlice.onChange,
    initialState,
  };
}

/**
 * Dedicated hook for row selection state.
 *
 * Same controlled/uncontrolled contract as {@link useCphTableState}.
 *
 * @example
 * ```tsx
 * // Uncontrolled
 * const { state, onRowSelectionChange, initialState } = useCphRowSelection({});
 *
 * // Controlled
 * const { state, onRowSelectionChange } = useCphRowSelection({
 *   controlled: true,
 *   value: selection,
 *   onChange: setSelection,
 * });
 * ```
 */
export interface UseCphRowSelectionOptions {
  readonly controlled?: boolean;
  readonly value?: RowSelectionState;
  readonly onChange?: OnChangeFn<RowSelectionState>;
  readonly initialValue?: RowSelectionState;
}

export interface UseCphRowSelectionReturn {
  readonly state: { readonly rowSelection: RowSelectionState } | {};
  readonly onRowSelectionChange?: OnChangeFn<RowSelectionState>;
  readonly initialState: { readonly rowSelection: RowSelectionState } | {};
}

export function useCphRowSelection(
  options: UseCphRowSelectionOptions = {},
): UseCphRowSelectionReturn {
  const { controlled = false, value, onChange, initialValue = {} } = options;

  const [internalSelection, setInternalSelection] = useState<RowSelectionState>(initialValue);
  const internalOnRowSelectionChange = (updaterOrValue: Updater<RowSelectionState>) => {
    setInternalSelection((current: RowSelectionState) =>
      typeof updaterOrValue === "function" ? updaterOrValue(current) : updaterOrValue,
    );
  };

  if (controlled) {
    if (value === undefined || onChange === undefined) {
      throw new Error("useCphRowSelection: controlled mode requires both `value` and `onChange`");
    }
    return {
      state: { rowSelection: value },
      onRowSelectionChange: onChange,
      initialState: {},
    };
  }

  return {
    state: { rowSelection: internalSelection },
    onRowSelectionChange: internalOnRowSelectionChange,
    initialState: { rowSelection: internalSelection },
  };
}
