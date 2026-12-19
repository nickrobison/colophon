/** @packageDocumentation Colophon Table package entry point. */

export { CphProvider, useCphDensity, useCphTheme } from "@nickrobison/colophon";

export { type CphTableFeatures, cphTableFeatures } from "./table/features";
export { useCphTable, type CphTableOptions } from "./table/useCphTable";
export {
  useCphTableState,
  useCphRowSelection,
  type StateSlice,
  type UseCphTableStateOptions,
  type UseCphTableStateReturn,
  type UseCphRowSelectionOptions,
  type UseCphRowSelectionReturn,
} from "./table/useCphTableState";
export { type CphColumnMeta, type CphTableSummaryContext, cphColumnHelper } from "./table/column";
export { getAggregationValue } from "./table/summary";
export {
  PAGE_SIZES,
  PAGE_SIZE_LABELS,
  DEFAULT_PAGE_SIZE,
  getTotalPages,
  nextPageSize,
  type PageSize,
} from "./table/pageSize";

export { composeClassName } from "./utils/composeClassName";
export { toCellText } from "./table/text";
// Registers the table config domain via module augmentation.
export * from "./config/domains";

export { CphTableDensityProvider } from "./theme/CphTableDensity";
export { useCphTableDensity } from "./theme/cphTableDensityContext";

// Table components
export { CphDataTable } from "./components/DataTable/CphDataTable";
export {
  CphSimpleTable,
  type CphSimpleTableColumn,
  type CphSimpleTableProps,
} from "./components/SimpleTable/CphSimpleTable";
export {
  CphCursorPagination,
  type CphCursorPaginationProps,
} from "./components/Pagination/CphCursorPagination";
export { CphTableHead, type CphTableHeadSelectAll } from "./components/TableHead/CphTableHead";
export { HeaderCell } from "./components/TableHead/HeaderCell";
export { CphTableRow } from "./components/TableRow/CphTableRow";
export { Cell } from "./components/TableRow/Cell";
export { CphRowDetail } from "./components/RowDetail/CphRowDetail";
export { CphSkeleton } from "./components/CphSkeleton";
export { CphTableEmpty } from "./components/CphTableEmpty";
export { CphTableStatus } from "./components/TableStatus/CphTableStatus";
export { CphTableSummary } from "./components/Summary/CphTableSummary";
export { CphPagination } from "./components/Pagination/CphPagination";
export { CphToolbar } from "./components/Toolbar/CphToolbar";
export { CphSortFilterSheet } from "./components/SortFilterSheet/CphSortFilterSheet";
export {
  CphMobileCards,
  CphMobileCard,
  type CphMobileCardsProps,
  type CphMobileCardProps,
} from "./components/MobileCards/CphMobileCards";
export { CphStatusChip } from "./components/StatusChip/CphStatusChip";
export {
  CphTableFilterMultiSelect,
  type CphTableFilterMultiSelectProps,
  type CphTableFilterOption,
} from "./components/FilterMultiSelect/CphTableFilterMultiSelect";
export {
  CphTableFilterRange,
  type CphTableFilterRangeProps,
  type CphTableFilterRangeValue,
} from "./components/FilterRange/CphTableFilterRange";
