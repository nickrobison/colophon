/** @packageDocumentation Demo table page. */

import { CphAppShell, CphToggleButtonGroup, type CphDensity } from "@nickrobison/colophon";
import { useCphConfigDomain, useCphPreferences } from "@nickrobison/colophon-config";
import {
  Cell,
  CphDataTable,
  CphPagination,
  CphSimpleTable,
  CphTableDensityProvider,
  CphTableHead,
  CphTableRow,
  CphToolbar,
  cphColumnHelper,
  cphTableFeatures,
  useCphTableState,
  toCellText,
  type CphSimpleTableColumn,
  type PageSize,
} from "@nickrobison/colophon-table";
import { useTable } from "@tanstack/react-table";
import { useState } from "react";
import type { Selection, SortDescriptor } from "react-aria-components";

import { rows as sourceRows } from "../data";

type LedgerRow = (typeof sourceRows)[number];

const helper = cphColumnHelper<LedgerRow>();
const columns = helper.columns([
  helper.accessor("id", { header: "ID", meta: { widthClass: "source" } }),
  helper.accessor("inquiry", { header: "Inquiry", enableSorting: true }),
  helper.accessor("owner", { header: "Owner", enableSorting: true }),
  helper.accessor("sources", {
    header: "Sources",
    enableSorting: true,
    meta: { numeric: true, aggregate: "sum" },
  }),
  helper.accessor("stageLabel", { header: "Stage" }),
]);

const simpleColumns: CphSimpleTableColumn<LedgerRow>[] = [
  { id: "inquiry", header: "Inquiry", accessor: (row) => row.inquiry, allowsSorting: true },
  { id: "owner", header: "Owner", accessor: (row) => row.owner, allowsSorting: true },
  {
    id: "sources",
    header: "Sources",
    accessor: (row) => row.sources,
    allowsSorting: true,
    align: "right",
  },
];

const handleSimpleNextPage = () => {
  // Demo: cursor pagination is consumer-driven; no backend is wired here.
};
const handleSimplePreviousPage = () => {};

export function TablesPage() {
  const { density } = useCphConfigDomain("table");
  const { setPreference } = useCphPreferences();
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const data = query
    ? sourceRows.filter((row) => row.inquiry.toLowerCase().includes(query))
    : sourceRows;

  const tableState = useCphTableState({});
  const table = useTable(
    {
      features: cphTableFeatures,
      columns,
      data,
      getRowId: (row) => row.id,
      enableMultiSort: false,
      ...tableState,
    },
    (state) => ({ pagination: state.pagination }),
  );

  const pagination = table.state.pagination;
  // Sound: the hook defaults pageSize to 8 and only PageSize values are ever
  // written through CphPagination.
  const pageSize = pagination.pageSize as PageSize;

  const [simpleSortDescriptor, setSimpleSortDescriptor] = useState<SortDescriptor>({
    column: "inquiry",
    direction: "ascending",
  });
  const [selectedKeys, setSelectedKeys] = useState<Selection>(new Set<string>());

  const handleDensityChange = (next: CphDensity) => {
    setPreference("table", { density: next });
  };

  return (
    <CphTableDensityProvider density={density}>
      <CphAppShell>
        <h1>Table Demo</h1>
        <p>Full register of table components.</p>
        <CphToggleButtonGroup<CphDensity>
          label="Table row density"
          value={density}
          onChange={handleDensityChange}
          options={[
            { value: "comfortable", label: "Comfortable" },
            { value: "compact", label: "Compact" },
            { value: "dense", label: "Dense" },
          ]}
        />
        <CphToolbar searchValue={search} onSearchChange={setSearch} />
        <CphDataTable table={table} tableLabel="Ledger register" showSummary>
          <CphTableHead table={table} />
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <CphTableRow
                key={row.id}
                className="cph-table__row"
                data-selected={row.getIsSelected() ? "true" : undefined}
              >
                {row.getVisibleCells().map((cell) => (
                  <Cell
                    key={cell.id}
                    columnId={cell.column.id}
                    {...(cell.column.id === "sources" ? { numeric: true } : {})}
                  >
                    {toCellText(cell.getValue())}
                  </Cell>
                ))}
              </CphTableRow>
            ))}
          </tbody>
        </CphDataTable>
        <CphPagination
          currentPage={pagination.pageIndex + 1}
          totalPages={table.getPageCount()}
          onPageChange={(page) => table.setPageIndex(page - 1)}
          pageSize={pageSize}
          onPageSizeChange={(size: PageSize) => table.setPageSize(size)}
        />
        <section className="mt-cph-8">
          <h2>Generic simple table</h2>
          <p>Sortable, selectable, cursor-paginated table via CphSimpleTable.</p>
          <CphSimpleTable
            aria-label="Inquiries"
            columns={simpleColumns}
            rows={sourceRows}
            selectionMode="multiple"
            selectedKeys={selectedKeys}
            onSelectionChange={setSelectedKeys}
            sortDescriptor={simpleSortDescriptor}
            onSortChange={setSimpleSortDescriptor}
            pagination={{
              hasNextPage: true,
              hasPreviousPage: true,
              startCursor: "start",
              endCursor: "end",
              onNextPage: handleSimpleNextPage,
              onPreviousPage: handleSimplePreviousPage,
            }}
          />
        </section>
      </CphAppShell>
    </CphTableDensityProvider>
  );
}
