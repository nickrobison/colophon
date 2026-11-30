/** @packageDocumentation Per-slice controlled state for TanStack Table v9. */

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

import { DEFAULT_PAGE_SIZE } from "./pageSize";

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

/**
 * Resolves a slice to its controlled value, consumer change handler, and initial value.
 *
 * @returns `[controlledValue, consumerChangeHandler, initialValue]` where exactly one of
 * `controlledValue`/`consumerChangeHandler` or `initialValue` is defined per slice.
 */
function resolveSlice<T>(
  slice: StateSlice<T> | undefined,
  defaultInitial: T,
): [
  controlledValue: T | undefined,
  consumerChangeHandler: OnChangeFn<T> | undefined,
  initialValue: T | undefined,
] {
  if (!slice) {
    return [undefined, undefined, defaultInitial];
  }
  if (slice.controlled) {
    return [slice.value, slice.onChange, undefined];
  }
  return [undefined, undefined, slice.initialValue ?? defaultInitial];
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
  const {
    sorting,
    columnFilters,
    columnVisibility,
    columnPinning,
    rowSelection,
    expanded,
    pagination,
  } = options;

  // Uncontrolled internal state (only used when slice is uncontrolled)
  const [_internalSorting, setInternalSorting] = useState<SortingState>(() =>
    sorting?.controlled === false ? (sorting.initialValue ?? []) : [],
  );
  const [_internalColumnFilters, setInternalColumnFilters] = useState<ColumnFiltersState>(() =>
    columnFilters?.controlled === false ? (columnFilters.initialValue ?? []) : [],
  );
  const [_internalColumnVisibility, setInternalColumnVisibility] = useState<ColumnVisibilityState>(
    () => (columnVisibility?.controlled === false ? (columnVisibility.initialValue ?? {}) : {}),
  );
  const [_internalColumnPinning, setInternalColumnPinning] = useState<ColumnPinningState>(() =>
    columnPinning?.controlled === false
      ? (columnPinning.initialValue ?? { start: [], end: [] })
      : { start: [], end: [] },
  );
  const [_internalRowSelection, setInternalRowSelection] = useState<RowSelectionState>(() =>
    rowSelection?.controlled === false ? (rowSelection.initialValue ?? {}) : {},
  );
  const [_internalExpanded, setInternalExpanded] = useState<ExpandedState>(() =>
    expanded?.controlled === false ? (expanded.initialValue ?? {}) : {},
  );
  const [_internalPagination, setInternalPagination] = useState<PaginationState>(() =>
    pagination?.controlled === false
      ? (pagination.initialValue ?? { pageIndex: 0, pageSize: DEFAULT_PAGE_SIZE })
      : { pageIndex: 0, pageSize: DEFAULT_PAGE_SIZE },
  );

  // Resolve each slice: controlled value, consumer handler, initial value
  const [controlledSorting, consumerOnSortingChange, initialSorting] = resolveSlice(sorting, []);

  const [controlledColumnFilters, consumerOnColumnFiltersChange, initialColumnFilters] =
    resolveSlice(columnFilters, []);

  const [controlledColumnVisibility, consumerOnColumnVisibilityChange, initialColumnVisibility] =
    resolveSlice(columnVisibility, {});

  const [controlledColumnPinning, consumerOnColumnPinningChange, initialColumnPinning] =
    resolveSlice(columnPinning, { start: [], end: [] });

  const [controlledRowSelection, consumerOnRowSelectionChange, initialRowSelection] = resolveSlice(
    rowSelection,
    {},
  );

  const [controlledExpanded, consumerOnExpandedChange, initialExpanded] = resolveSlice(
    expanded,
    {},
  );

  const [controlledPagination, consumerOnPaginationChange, initialPagination] = resolveSlice(
    pagination,
    { pageIndex: 0, pageSize: DEFAULT_PAGE_SIZE },
  );

  // Internal setters for uncontrolled slices (stable callbacks)
  const internalOnSortingChange = (updaterOrValue: Updater<SortingState>) => {
    setInternalSorting((current: SortingState) =>
      typeof updaterOrValue === "function" ? updaterOrValue(current) : updaterOrValue,
    );
  };

  const internalOnColumnFiltersChange = (updaterOrValue: Updater<ColumnFiltersState>) => {
    setInternalColumnFilters((current: ColumnFiltersState) =>
      typeof updaterOrValue === "function" ? updaterOrValue(current) : updaterOrValue,
    );
  };

  const internalOnColumnVisibilityChange = (updaterOrValue: Updater<ColumnVisibilityState>) => {
    setInternalColumnVisibility((current: ColumnVisibilityState) =>
      typeof updaterOrValue === "function" ? updaterOrValue(current) : updaterOrValue,
    );
  };

  const internalOnColumnPinningChange = (updaterOrValue: Updater<ColumnPinningState>) => {
    setInternalColumnPinning((current: ColumnPinningState) =>
      typeof updaterOrValue === "function" ? updaterOrValue(current) : updaterOrValue,
    );
  };

  const internalOnRowSelectionChange = (updaterOrValue: Updater<RowSelectionState>) => {
    setInternalRowSelection((current: RowSelectionState) =>
      typeof updaterOrValue === "function" ? updaterOrValue(current) : updaterOrValue,
    );
  };

  // Internal setter for expansion with single-row enforcement
  const internalOnExpandedChange = (updaterOrValue: Updater<ExpandedState>) => {
    setInternalExpanded((current: ExpandedState) => {
      const next = typeof updaterOrValue === "function" ? updaterOrValue(current) : updaterOrValue;

      // `true` means "expand all rows" in TanStack — normalize to collapsed so
      // the single-row guarantee holds no matter how the update arrives.
      if (next === true) return {};
      if (typeof next === "object" && next !== null) {
        const record = next as Record<string, boolean>;
        const keys = Object.keys(record);
        const trueKeys = keys.filter((k) => record[k]);
        if (trueKeys.length > 1) {
          const lastKey = trueKeys[trueKeys.length - 1];
          if (lastKey !== undefined) {
            const singleExpansion: Record<string, boolean> = {};
            singleExpansion[lastKey] = true;
            return singleExpansion;
          }
        }
      }
      return next;
    });
  };

  const internalOnPaginationChange = (updaterOrValue: Updater<PaginationState>) => {
    setInternalPagination((current) =>
      typeof updaterOrValue === "function" ? updaterOrValue(current) : updaterOrValue,
    );
  };

  // Build the return object with conditional spreads to satisfy exactOptionalPropertyTypes.
  // Controlled slices expose consumer values; uncontrolled slices expose the
  // hook-owned values so updates through the internal handlers are visible
  // to TanStack on the next render.
  const state = {
    ...(sorting?.controlled === true && controlledSorting !== undefined
      ? { sorting: controlledSorting }
      : {}),
    ...(sorting?.controlled === false || sorting === undefined
      ? { sorting: _internalSorting }
      : {}),
    ...(columnFilters?.controlled === true && controlledColumnFilters !== undefined
      ? { columnFilters: controlledColumnFilters }
      : {}),
    ...(columnFilters?.controlled === false || columnFilters === undefined
      ? { columnFilters: _internalColumnFilters }
      : {}),
    ...(columnVisibility?.controlled === true && controlledColumnVisibility !== undefined
      ? { columnVisibility: controlledColumnVisibility }
      : {}),
    ...(columnVisibility?.controlled === false || columnVisibility === undefined
      ? { columnVisibility: _internalColumnVisibility }
      : {}),
    ...(columnPinning?.controlled === true && controlledColumnPinning !== undefined
      ? { columnPinning: controlledColumnPinning }
      : {}),
    ...(columnPinning?.controlled === false || columnPinning === undefined
      ? { columnPinning: _internalColumnPinning }
      : {}),
    ...(rowSelection?.controlled === true && controlledRowSelection !== undefined
      ? { rowSelection: controlledRowSelection }
      : {}),
    ...(rowSelection?.controlled === false || rowSelection === undefined
      ? { rowSelection: _internalRowSelection }
      : {}),
    ...(expanded?.controlled === true && controlledExpanded !== undefined
      ? { expanded: controlledExpanded }
      : {}),
    ...(expanded?.controlled === false || expanded === undefined
      ? { expanded: _internalExpanded }
      : {}),
    ...(pagination?.controlled === true && controlledPagination !== undefined
      ? { pagination: controlledPagination }
      : {}),
    ...(pagination?.controlled === false || pagination === undefined
      ? { pagination: _internalPagination }
      : {}),
  };

  const initialState = {
    ...(initialSorting !== undefined ? { sorting: initialSorting } : {}),
    ...(initialColumnFilters !== undefined ? { columnFilters: initialColumnFilters } : {}),
    ...(initialColumnVisibility !== undefined ? { columnVisibility: initialColumnVisibility } : {}),
    ...(initialColumnPinning !== undefined ? { columnPinning: initialColumnPinning } : {}),
    ...(initialRowSelection !== undefined ? { rowSelection: initialRowSelection } : {}),
    ...(initialExpanded !== undefined ? { expanded: initialExpanded } : {}),
    ...(initialPagination !== undefined ? { pagination: initialPagination } : {}),
  };

  return {
    state,
    ...(sorting?.controlled === true && consumerOnSortingChange !== undefined
      ? { onSortingChange: consumerOnSortingChange }
      : { onSortingChange: internalOnSortingChange }),
    ...(columnFilters?.controlled === true && consumerOnColumnFiltersChange !== undefined
      ? { onColumnFiltersChange: consumerOnColumnFiltersChange }
      : { onColumnFiltersChange: internalOnColumnFiltersChange }),
    ...(columnVisibility?.controlled === true && consumerOnColumnVisibilityChange !== undefined
      ? { onColumnVisibilityChange: consumerOnColumnVisibilityChange }
      : { onColumnVisibilityChange: internalOnColumnVisibilityChange }),
    ...(columnPinning?.controlled === true && consumerOnColumnPinningChange !== undefined
      ? { onColumnPinningChange: consumerOnColumnPinningChange }
      : { onColumnPinningChange: internalOnColumnPinningChange }),
    ...(rowSelection?.controlled === true && consumerOnRowSelectionChange !== undefined
      ? { onRowSelectionChange: consumerOnRowSelectionChange }
      : { onRowSelectionChange: internalOnRowSelectionChange }),
    ...(expanded?.controlled === true && consumerOnExpandedChange !== undefined
      ? { onExpandedChange: consumerOnExpandedChange }
      : { onExpandedChange: internalOnExpandedChange }),
    ...(pagination?.controlled === true && consumerOnPaginationChange !== undefined
      ? { onPaginationChange: consumerOnPaginationChange }
      : { onPaginationChange: internalOnPaginationChange }),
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
