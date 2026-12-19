/** @packageDocumentation Table summary/aggregate footer row. */

import type { Column, Row, RowData, Table } from "@tanstack/react-table";
import type { ReactNode } from "react";

import type { CphColumnMeta, CphTableSummaryContext } from "../../table/column";
import type { CphTableFeatures } from "../../table/features";
import { toCellText } from "../../table/text";
import { pinnedCellStyle, usePinnedOffset } from "../DataTable/pinnedOffsets";

export type CphTableSummaryLabel = ReactNode | ((context: CphTableSummaryContext) => ReactNode);

export interface CphTableSummaryProps<TData extends RowData> {
  /** The TanStack Table instance. */
  table: Table<CphTableFeatures, TData>;
  /** Opt-in: show the summary footer. When false, no tfoot is rendered. */
  showSummary?: boolean;
  /** Total row count (unfiltered) for "of N total" note. */
  totalCount?: number;
  /** Custom first-column label (defaults to "Summary"); function form receives filtered/total counts. */
  summaryLabel?: CphTableSummaryLabel;
}

function formatAggregateValue<TData extends RowData>(
  column: Column<CphTableFeatures, TData, unknown>,
  meta: CphColumnMeta,
  filteredRows: Row<CphTableFeatures, TData>[],
): ReactNode {
  const aggregatedValue = column.getAggregationValue({ rows: filteredRows });
  const formattedValue = meta.format ? meta.format(aggregatedValue) : toCellText(aggregatedValue);
  if (meta.aggregateCaption === undefined) return formattedValue;
  return (
    <>
      {formattedValue}
      <small className="cph-table__summary-caption">{meta.aggregateCaption}</small>
    </>
  );
}

function getCellContent<TData extends RowData>(
  column: Column<CphTableFeatures, TData, unknown>,
  meta: CphColumnMeta | undefined,
  filteredRows: Row<CphTableFeatures, TData>[],
  summaryContext: CphTableSummaryContext,
): ReactNode {
  if (meta === undefined) return null;
  if (meta.summaryContent) return meta.summaryContent(summaryContext);
  if (meta.aggregate) return formatAggregateValue(column, meta, filteredRows);
  if (meta.summaryPlaceholder !== undefined) return meta.summaryPlaceholder;
  return null;
}

function renderSummaryLabel(
  summaryLabel: CphTableSummaryLabel | undefined,
  summaryContext: CphTableSummaryContext,
): ReactNode {
  if (summaryLabel === undefined) return "Summary";
  if (typeof summaryLabel === "function") return summaryLabel(summaryContext);
  return summaryLabel;
}

/**
 * Sticky footer showing aggregated values for filtered rows.
 *
 * Renders as `<tfoot class="cph-table__summary">` when `showSummary` is true.
 * When false or absent, no `<tfoot>` element exists in the DOM.
 *
 * Each visible leaf column with `meta.aggregate` ("sum" | "mean" | "count")
 * displays its filter-aware aggregate. Columns without an aggregate render empty.
 * An "of N total" note shows the filtered row count against the total.
 */
export function CphTableSummary<TData extends RowData>({
  table,
  showSummary = false,
  totalCount,
  summaryLabel,
}: Readonly<CphTableSummaryProps<TData>>) {
  if (!showSummary) {
    return null;
  }

  const filteredRows = table.getFilteredRowModel().rows;
  const filteredCount = filteredRows.length;
  const leafColumns = table.getAllLeafColumns().filter((col) => col.getIsVisible());

  return (
    <tfoot className="cph-table__summary" data-cph-table="summary" aria-label="Summary">
      <tr>
        {leafColumns.map((column, index) => (
          <SummaryCell
            key={column.id}
            column={column}
            isFirstColumn={index === 0}
            filteredRows={filteredRows}
            filteredCount={filteredCount}
            {...(totalCount === undefined ? {} : { totalCount })}
            {...(summaryLabel === undefined ? {} : { summaryLabel })}
          />
        ))}
      </tr>
    </tfoot>
  );
}

function SummaryCell<TData extends RowData>({
  column,
  isFirstColumn,
  filteredRows,
  filteredCount,
  totalCount,
  summaryLabel,
}: Readonly<{
  column: Column<CphTableFeatures, TData, unknown>;
  isFirstColumn: boolean;
  filteredRows: Row<CphTableFeatures, TData>[];
  filteredCount: number;
  totalCount?: number;
  summaryLabel?: CphTableSummaryLabel;
}>) {
  const offset = usePinnedOffset(column.id);
  const meta = column.columnDef.meta;
  const pinned = column.getIsPinned();
  const isPinned = pinned === "start" || pinned === "end";
  const isNumeric = meta?.numeric === true;
  const pinnedStyle = pinnedCellStyle(pinned, offset);

  const summaryContext: CphTableSummaryContext = {
    filteredCount,
    ...(totalCount === undefined ? {} : { totalCount }),
  };
  const cellContent = getCellContent(column, meta, filteredRows, summaryContext);

  // First column renders as <th scope="row"> for the label/note
  if (isFirstColumn) {
    const labelContent = renderSummaryLabel(summaryLabel, summaryContext);
    return (
      <th
        scope="row"
        className={`cph-table__summary-cell ${isPinned ? "cph-table__pinned" : ""}`}
        style={pinnedStyle}
        data-cph-table="summary-cell"
        data-pinned={isPinned ? "true" : undefined}
      >
        <span data-cph-table="summary-label">{labelContent}</span>
        {totalCount !== undefined && filteredCount !== totalCount && (
          <small data-cph-table="total-note">of {totalCount} total</small>
        )}
      </th>
    );
  }

  // Data columns render as <td>
  return (
    <td
      className={`cph-table__summary-cell ${isNumeric ? "cph-table__numeric" : ""} ${isPinned ? "cph-table__pinned" : ""}`}
      style={pinnedStyle}
      data-cph-table="summary-cell"
      data-pinned={isPinned ? "true" : undefined}
      data-numeric={isNumeric ? "true" : undefined}
    >
      {cellContent}
    </td>
  );
}
