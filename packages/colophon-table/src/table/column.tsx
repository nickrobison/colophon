import {
  createColumnHelper,
  type CellData,
  type ColumnDef,
  type RowData,
} from "@tanstack/react-table";
import type { ReactNode } from "react";

import type { CphStatusTone } from "../components/StatusChip/CphStatusChip";
import type { CphTableFeatures } from "./features";

export interface CphTableSummaryContext {
  /** Number of rows after filtering. */
  filteredCount: number;
  /** Unfiltered total row count when supplied by the table/summary. */
  totalCount?: number;
}

/**
 * Per-column presentation config, carried on TanStack's `meta` bag so the table
 * primitives stay generic and know nothing about any specific dataset.
 */
export interface CphColumnMeta {
  numeric?: boolean;
  align?: "left" | "right";
  aggregate?: "sum" | "mean" | "count";
  format?: (value: unknown) => string;
  /** Small caption rendered under an aggregate value, e.g. "sum" or "average". */
  aggregateCaption?: ReactNode;
  /** Custom content for a non-aggregate summary cell; takes precedence over aggregate. */
  summaryContent?: (context: CphTableSummaryContext) => ReactNode;
  /** Fallback placeholder for a non-aggregate summary cell. */
  summaryPlaceholder?: ReactNode;
  widthClass?: string;
  statusTone?: (value: unknown) => CphStatusTone;
}

type WithMeta = { meta?: CphColumnMeta };

/** Creates a column def bound to `TData` with {@link CphColumnMeta} typing. */
export function cphColumnHelper<TData extends RowData>() {
  return createColumnHelper<CphTableFeatures, TData>();
}

/** Reads `meta` off a column def without the generic noise at call sites. */
export function metaOf<TData extends RowData, TValue extends CellData = CellData>(
  def: ColumnDef<CphTableFeatures, TData, TValue>,
): CphColumnMeta {
  return (def as WithMeta).meta ?? {};
}
