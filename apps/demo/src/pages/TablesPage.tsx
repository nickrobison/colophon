/** @packageDocumentation Demo tables page matching the Figma source-register specimen. */

import {
  type CphBadgeTone,
  type CphDensity,
  type CphTheme,
  CphButton,
  CphIcon,
  CphMasthead,
  CphPageHeading,
  CphProvider,
  CphSectionHeading,
  CphThemeToggle,
  CphToggleButtonGroup,
} from "@nickrobison/colophon";
import { CphSelect } from "@nickrobison/colophon-forms";
import {
  Cell,
  CphDataTable,
  CphMobileCards,
  CphPagination,
  CphRowDetail,
  CphSkeleton,
  CphSortFilterSheet,
  CphStatusChip,
  CphTableEmpty,
  CphTableHead,
  CphTableRow,
  CphTableStatus,
  CphToolbar,
  cphColumnHelper,
  cphTableFeatures,
  toCellText,
  useCphTableState,
  type PageSize,
} from "@nickrobison/colophon-table";
import {
  useTable,
  type ColumnFiltersState,
  type ExpandedState,
  type OnChangeFn,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
  type Updater,
} from "@tanstack/react-table";
import { Fragment, useEffect, useRef, useState, type ReactElement } from "react";

import { collections, sources, type Source, type SourceStatus } from "../tablesData";

const PAGE_SIZE_BY_DENSITY: Record<CphDensity, PageSize> = {
  comfortable: 8,
  compact: 12,
  dense: 20,
};

const STATUS_VALUES: SourceStatus[] = ["Indexed", "In review", "Needs attention", "Archived"];

const statusTone = (status: SourceStatus): CphBadgeTone => {
  if (status === "Indexed") return "sage";
  if (status === "In review") return "orange";
  if (status === "Needs attention") return "error";
  return "neutral";
};

const formatNumber = (value: number) => value.toLocaleString("en-US");
const formatDate = (value: string) => `${value.slice(8)} Jun 2025`;

function readAppearance() {
  const q = new URLSearchParams(window.location.search);
  const theme = q.get("theme");
  return {
    theme: (theme === "dark" ? "dark" : "light") as CphTheme,
  };
}

const helper = cphColumnHelper<Source>();

function applyUpdater<T>(current: T, updater: Updater<T>): T {
  return typeof updater === "function" ? (updater as (previous: T) => T)(current) : updater;
}

const columns = helper.columns([
  helper.accessor("title", {
    header: "Source",
    enableSorting: true,
    enablePinning: true,
    filterFn: (row, _columnId, filterValue) => {
      const query = String(filterValue ?? "")
        .trim()
        .toLowerCase();
      if (!query) return true;
      const source = row.original;
      return `${source.title} ${source.author} ${source.id} ${source.collection}`
        .toLowerCase()
        .includes(query);
    },
    meta: { widthClass: "source" },
  }),
  helper.accessor("type", {
    header: "Type",
    enableSorting: true,
    meta: { widthClass: "type", summaryPlaceholder: "—" },
  }),
  helper.accessor("collection", {
    header: "Collection",
    enableSorting: true,
    filterFn: (row, columnId, filterValue) =>
      !filterValue || filterValue === "all" || row.getValue(columnId) === filterValue,
    meta: {
      widthClass: "collection",
      summaryContent: ({ filteredCount, totalCount }) =>
        totalCount !== undefined && filteredCount !== totalCount
          ? `of ${totalCount} total · filtered`
          : "All sources · all pages",
    },
  }),
  helper.accessor("status", {
    header: "Status",
    enableSorting: true,
    filterFn: (row, columnId, filterValue) =>
      !filterValue || filterValue === "all" || row.getValue(columnId) === filterValue,
    meta: { widthClass: "status", summaryPlaceholder: "—" },
  }),
  helper.accessor("links", {
    header: "Links",
    enableSorting: true,
    meta: {
      widthClass: "number",
      numeric: true,
      aggregate: "sum",
      aggregateCaption: "sum",
    },
  }),
  helper.accessor("citations", {
    header: "Citations",
    enableSorting: true,
    meta: {
      widthClass: "number",
      numeric: true,
      aggregate: "sum",
      aggregateCaption: "sum",
    },
  }),
  helper.accessor("confidence", {
    header: "Confidence",
    enableSorting: true,
    meta: {
      widthClass: "confidence",
      numeric: true,
      aggregate: "mean",
      aggregateCaption: "average",
      format: (value) => `${Math.round(Number(value))}%`,
    },
  }),
  helper.accessor("updated", {
    header: "Updated",
    enableSorting: true,
    meta: { widthClass: "date", summaryPlaceholder: "—" },
  }),
]);

const columnLabels: { id: string; label: string }[] = [
  { id: "title", label: "Source" },
  { id: "type", label: "Type" },
  { id: "collection", label: "Collection" },
  { id: "status", label: "Status" },
  { id: "links", label: "Links" },
  { id: "citations", label: "Citations" },
  { id: "confidence", label: "Confidence" },
  { id: "updated", label: "Updated" },
];

function SourceDetails({ source }: Readonly<{ source: Source }>): ReactElement {
  return (
    <div className="cph-tables-detail">
      <div className="cph-tables-detail-copy">
        <span className="cph-tables-meta">{source.id} / Research note</span>
        <h3>{source.title}</h3>
        <p className="cph-tables-author">{source.author}</p>
        <p>{source.note}</p>
      </div>
      <dl className="cph-tables-facts">
        <div>
          <dt>Collection</dt>
          <dd>{source.collection}</dd>
        </div>
        <div>
          <dt>Type</dt>
          <dd>{source.type}</dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd>
            <CphStatusChip tone={statusTone(source.status)}>{source.status}</CphStatusChip>
          </dd>
        </div>
        <div>
          <dt>Updated</dt>
          <dd>{formatDate(source.updated)}</dd>
        </div>
        <div>
          <dt>Linked concepts</dt>
          <dd>{formatNumber(source.links)}</dd>
        </div>
        <div>
          <dt>Citations</dt>
          <dd>{formatNumber(source.citations)}</dd>
        </div>
        <div>
          <dt>Confidence</dt>
          <dd>{source.confidence}%</dd>
        </div>
      </dl>
    </div>
  );
}

const appearance = readAppearance();

export function TablesPage() {
  const [density, setDensity] = useState<CphDensity>("compact");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [collectionFilter, setCollectionFilter] = useState("all");
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [sorting, setSorting] = useState<SortingState>([{ id: "title", desc: false }]);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: PAGE_SIZE_BY_DENSITY.compact,
  });
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [expanded, setExpanded] = useState<ExpandedState>({});
  const [showTotals, setShowTotals] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 760px)").matches,
  );
  const reloadTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 760px)");
    const update = () => {
      const mobile = media.matches;
      setIsMobile(mobile);
      setPagination((current) => ({
        ...current,
        pageIndex: 0,
        pageSize: mobile ? PAGE_SIZE_BY_DENSITY.comfortable : PAGE_SIZE_BY_DENSITY[density],
      }));
      setExpanded({});
    };
    media.addEventListener("change", update);
    return () => {
      media.removeEventListener("change", update);
    };
  }, [density]);

  useEffect(
    () => () => {
      window.clearTimeout(reloadTimer.current);
    },
    [],
  );

  const resetView = () => {
    setPagination((current) => ({ ...current, pageIndex: 0 }));
    setExpanded({});
  };

  const updateFilters = (
    nextSearch = search,
    nextStatus = statusFilter,
    nextCollection = collectionFilter,
  ) => {
    setSearch(nextSearch);
    setStatusFilter(nextStatus);
    setCollectionFilter(nextCollection);
    const filters: ColumnFiltersState = [];
    if (nextSearch.trim()) filters.push({ id: "title", value: nextSearch.trim() });
    if (nextStatus !== "all") filters.push({ id: "status", value: nextStatus });
    if (nextCollection !== "all") filters.push({ id: "collection", value: nextCollection });
    setColumnFilters(filters);
    resetView();
  };

  const handleSortingChange: OnChangeFn<SortingState> = (updater) => {
    setSorting((current) => applyUpdater(current, updater));
    resetView();
  };

  const handleColumnFiltersChange: OnChangeFn<ColumnFiltersState> = (updater) => {
    setColumnFilters((current) => applyUpdater(current, updater));
    resetView();
  };

  const handlePaginationChange: OnChangeFn<PaginationState> = (updater) => {
    setPagination((current) => applyUpdater(current, updater));
    setExpanded({});
  };

  const handleRowSelectionChange: OnChangeFn<RowSelectionState> = (updater) => {
    setRowSelection((current) => applyUpdater(current, updater));
  };

  const tableState = useCphTableState({
    sorting: { controlled: true, value: sorting, onChange: handleSortingChange },
    columnFilters: { controlled: true, value: columnFilters, onChange: handleColumnFiltersChange },
    pagination: { controlled: true, value: pagination, onChange: handlePaginationChange },
    rowSelection: { controlled: true, value: rowSelection, onChange: handleRowSelectionChange },
    expanded: {
      controlled: true,
      value: expanded,
      onChange: (updater) => setExpanded((current) => applyUpdater(current, updater)),
    },
    columnPinning: { controlled: false, initialValue: { start: ["title"], end: [] } },
  });

  const table = useTable(
    {
      features: cphTableFeatures,
      columns,
      data: sources,
      getRowId: (row) => row.id,
      enableMultiSort: false,
      enableColumnPinning: true,
      enableRowSelection: true,
      getRowCanExpand: () => true,
      ...tableState,
    },
    (state) => ({
      sorting: state.sorting,
      columnFilters: state.columnFilters,
      pagination: state.pagination,
      rowSelection: state.rowSelection,
      expanded: state.expanded,
      columnPinning: state.columnPinning,
    }),
  );

  const filteredCount = table.getFilteredRowModel().rows.length;
  const visibleRows = table.getRowModel().rows;
  const selectedCount = table.getSelectedRowModel().rows.length;
  const pageSize = pagination.pageSize as PageSize;
  const hasFilter = Boolean(search.trim() || statusFilter !== "all" || collectionFilter !== "all");
  const visibleColumnCount = table.getVisibleLeafColumns().length;

  const allSelected = visibleRows.length > 0 && visibleRows.every((row) => row.getIsSelected());
  const someSelected = visibleRows.some((row) => row.getIsSelected()) && !allSelected;

  const toggleSelectAll = (checked: boolean) => {
    setRowSelection((current) => {
      const next = { ...current };
      for (const row of visibleRows) {
        if (checked) next[row.id] = true;
        else delete next[row.id];
      }
      return next;
    });
  };

  const clearFilters = () => {
    updateFilters("", "all", "all");
  };

  const reload = () => {
    setLoading(true);
    window.clearTimeout(reloadTimer.current);
    reloadTimer.current = window.setTimeout(() => {
      setLoading(false);
    }, 500);
  };

  const handleDensityChange = (next: CphDensity) => {
    setDensity(next);
    const nextSize = isMobile ? PAGE_SIZE_BY_DENSITY.comfortable : PAGE_SIZE_BY_DENSITY[next];
    setPagination((current) => ({ ...current, pageIndex: 0, pageSize: nextSize }));
    setExpanded({});
  };

  const sortKey = sorting[0]?.id ?? "title";
  const sortDirection = sorting[0]?.desc ? "desc" : "asc";

  return (
    <CphProvider defaultTheme={appearance.theme} defaultDensity="compact">
      <div className="cph-tables-page">
        <CphMasthead
          brand={{ mark: "K", name: "Kepler", subtitle: "Knowledge Systems", href: "#" }}
          navItems={[
            { id: "dashboard", label: "Dashboard" },
            { id: "forms", label: "Forms" },
            { id: "tables", label: "Data tables" },
          ]}
          navLabel="Design system pages"
          selectedId="tables"
          onSelect={(id) => {
            if (id === "dashboard") window.location.hash = "";
            else if (id === "forms") window.location.hash = "forms";
          }}
          actions={
            <>
              <span className="cph-tables-meta">
                Colophon <span className="cph-tables-version">v.1.0</span>
              </span>
              <CphThemeToggle />
            </>
          }
        />

        <main className="cph-tables-main">
          <CphPageHeading
            className="cph-tables-hero"
            eyebrow="Colophon / Component library 03"
            title="A closer reading."
            description="Many sources. One considered view. A table system for finding the signal between the lines."
            actions={
              <div className="cph-tables-hero-note">
                <span className="cph-tables-meta">The data table</span>
                <p>
                  Built for comparison,
                  <br />
                  <em>not decoration.</em>
                </p>
                <span className="cph-tables-meta">L0 surface · 200ms motion</span>
              </div>
            }
          />

          <section aria-labelledby="register-heading" className="cph-tables-register">
            <CphSectionHeading
              index="01 / Interactive specimen"
              title={
                <span id="register-heading">
                  Source register <span className="cph-tables-count">128</span>
                </span>
              }
              description="A working index of the ideas behind your knowledge graph."
              meta={
                <div className="cph-tables-density">
                  <span className="cph-tables-meta">Row density</span>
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
                </div>
              }
            />

            <CphToolbar
              className="cph-tables-toolbar"
              searchValue={search}
              onSearchChange={(value) => updateFilters(value, statusFilter, collectionFilter)}
              searchPlaceholder="Search title, author, or source ID…"
              filters={[
                {
                  key: "status",
                  label: "Status",
                  value: statusFilter,
                  options: [
                    { value: "all", label: "All statuses" },
                    ...STATUS_VALUES.map((item) => ({ value: item, label: item })),
                  ],
                  onChange: (value) => updateFilters(search, value, collectionFilter),
                },
                {
                  key: "collection",
                  label: "Collection",
                  value: collectionFilter,
                  options: [
                    { value: "all", label: "All collections" },
                    ...collections.map((item) => ({ value: item, label: item })),
                  ],
                  onChange: (value) => updateFilters(search, statusFilter, value),
                },
              ]}
              actions={
                <>
                  <CphButton
                    variant="text"
                    aria-pressed={showTotals}
                    onPress={() => setShowTotals((value) => !value)}
                  >
                    <span aria-hidden="true">∑</span> Summary
                  </CphButton>
                  <CphButton variant="text" onPress={reload} isDisabled={loading}>
                    <CphIcon name="arrow" size={14} />
                    <span>Reload</span>
                  </CphButton>
                </>
              }
            />

            <CphTableStatus
              count={filteredCount}
              total={sources.length}
              selectedCount={selectedCount}
              hasFilters={hasFilter}
              isLoading={loading}
              itemLabel="sources"
              loadingLabel="Loading sources…"
              onClearFilters={clearFilters}
              onClearSelection={() => setRowSelection({})}
              hint={isMobile ? undefined : "Click a heading to sort · a source to unfold"}
            />

            {!isMobile && (
              <>
                <CphDataTable
                  table={table}
                  tableLabel="Research source register"
                  showSummary={showTotals}
                  summaryLabel={({ filteredCount: count }) => `Total ${count} sources`}
                  className="cph-tables-data-table"
                >
                  <CphTableHead
                    table={table}
                    selectAll={{
                      columnId: "title",
                      checked: allSelected,
                      indeterminate: someSelected,
                      onChange: toggleSelectAll,
                    }}
                  />
                  {loading ? (
                    <tbody>
                      <CphSkeleton
                        rowCount={pageSize}
                        visibleColumnCount={visibleColumnCount}
                        density={density}
                      />
                    </tbody>
                  ) : visibleRows.length === 0 ? (
                    <CphTableEmpty
                      message="No sources match this view."
                      action={
                        <CphButton variant="text" onPress={clearFilters}>
                          Clear filters
                        </CphButton>
                      }
                      visibleColumnCount={visibleColumnCount}
                    />
                  ) : (
                    <tbody>
                      {visibleRows.map((row) => {
                        const source = row.original;
                        const isExpanded = row.getIsExpanded();
                        return (
                          <Fragment key={row.id}>
                            <CphTableRow
                              className="cph-table__row"
                              data-selected={row.getIsSelected() ? "true" : undefined}
                              data-expanded={isExpanded ? "true" : undefined}
                            >
                              {row.getVisibleCells().map((cell) => {
                                const columnId = cell.column.id;
                                const pinned = cell.column.getIsPinned();
                                const columnMeta = cell.column.columnDef.meta;
                                const isNumeric = columnMeta?.numeric === true;
                                let content: React.ReactNode;
                                if (columnId === "title") {
                                  content = (
                                    <div className="cph-table__source-cell">
                                      <input
                                        type="checkbox"
                                        className="cph-table__checkbox"
                                        aria-label={`Select ${source.title}`}
                                        checked={row.getIsSelected()}
                                        onChange={() => row.toggleSelected()}
                                      />
                                      <button
                                        type="button"
                                        className="cph-table__disclosure"
                                        aria-label={`${isExpanded ? "Collapse" : "Expand"} ${source.title}`}
                                        aria-expanded={isExpanded}
                                        onClick={() => row.toggleExpanded()}
                                      >
                                        {isExpanded ? "−" : "+"}
                                      </button>
                                      <span className="cph-table__truncate" title={source.title}>
                                        {source.title}
                                      </span>
                                    </div>
                                  );
                                } else if (columnId === "status") {
                                  content = (
                                    <CphStatusChip tone={statusTone(source.status)}>
                                      {source.status}
                                    </CphStatusChip>
                                  );
                                } else if (columnId === "links") {
                                  content = formatNumber(source.links);
                                } else if (columnId === "citations") {
                                  content = formatNumber(source.citations);
                                } else if (columnId === "confidence") {
                                  content = `${source.confidence}%`;
                                } else if (columnId === "updated") {
                                  content = formatDate(source.updated);
                                } else {
                                  content = toCellText(cell.getValue());
                                }
                                return (
                                  <Cell
                                    key={cell.id}
                                    columnId={columnId}
                                    {...(columnId === "title" ? { pinned: "start" } : {})}
                                    {...(pinned === "start" || pinned === "end" ? { pinned } : {})}
                                    {...(isNumeric ? { numeric: true } : {})}
                                  >
                                    {content}
                                  </Cell>
                                );
                              })}
                            </CphTableRow>
                            {isExpanded && (
                              <CphRowDetail visibleCellsCount={visibleColumnCount} expanded>
                                <SourceDetails source={source} />
                              </CphRowDetail>
                            )}
                          </Fragment>
                        );
                      })}
                    </tbody>
                  )}
                </CphDataTable>

                <CphPagination
                  currentPage={pagination.pageIndex + 1}
                  totalPages={table.getPageCount()}
                  onPageChange={(page) => {
                    handlePaginationChange({ ...pagination, pageIndex: page - 1 });
                  }}
                  pageSize={pageSize}
                  onPageSizeChange={(size: PageSize) => {
                    handlePaginationChange({ ...pagination, pageSize: size, pageIndex: 0 });
                  }}
                  totalItems={filteredCount}
                  showPageSizeControl={false}
                />
              </>
            )}

            {isMobile && (
              <>
                <CphMobileCards
                  rows={visibleRows.map((row) => ({
                    id: row.original.id,
                    isSelected: row.getIsSelected(),
                    content: <SourceDetails source={row.original} />,
                  }))}
                  onSelectionChange={(id, selected) => {
                    setRowSelection((current) => {
                      const next = { ...current };
                      if (selected) next[id] = true;
                      else delete next[id];
                      return next;
                    });
                  }}
                />
                <CphPagination
                  currentPage={pagination.pageIndex + 1}
                  totalPages={table.getPageCount()}
                  onPageChange={(page) => {
                    handlePaginationChange({ ...pagination, pageIndex: page - 1 });
                  }}
                  pageSize={pageSize}
                  onPageSizeChange={(size: PageSize) => {
                    handlePaginationChange({ ...pagination, pageSize: size, pageIndex: 0 });
                  }}
                  totalItems={filteredCount}
                  showPageSizeControl={false}
                />
              </>
            )}
          </section>

          <section className="cph-tables-principles" aria-label="Table design principles">
            <div>
              <span className="cph-tables-meta">I / Rhythm</span>
              <h3>Density, without noise.</h3>
              <p>44, 36, or 28px rows. The type stays legible; the space does the work.</p>
            </div>
            <div>
              <span className="cph-tables-meta">II / Orientation</span>
              <h3>Keep the subject in view.</h3>
              <p>The source stays pinned. Hairline rules carry the eye across the ledger.</p>
            </div>
            <div>
              <span className="cph-tables-meta">III / Context</span>
              <h3>Detail, on your terms.</h3>
              <p>Unfold one source at a time. Totals appear only when you ask for them.</p>
            </div>
          </section>
          <footer className="cph-tables-footer">
            <span>Kepler Knowledge Systems</span>
            <span>Colophon · Data tables / 03</span>
            <span>Sample research corpus · June 2025</span>
          </footer>
        </main>

        {isMobile && (
          <div className="cph-tables-mobile-controls">
            <CphSortFilterSheet
              trigger={
                <button type="button" className="cph-tables-mobile-trigger">
                  Sort &amp; filter{hasFilter ? " · Active" : ""}
                </button>
              }
              title="Refine the register"
              actions={
                <>
                  <CphButton variant="text" onPress={clearFilters}>
                    Reset filters
                  </CphButton>
                  <CphButton variant="primary" slot="close">
                    Show {filteredCount} sources
                  </CphButton>
                </>
              }
            >
              <CphSelect
                label="Sort by"
                options={columnLabels.map((column) => ({
                  value: column.id,
                  label: column.label,
                }))}
                selectedKey={sortKey}
                onSelectionChange={(key) => {
                  if (typeof key === "string") {
                    handleSortingChange([{ id: key, desc: sortDirection === "desc" }]);
                  }
                }}
              />
              <CphSelect
                label="Direction"
                options={[
                  { value: "asc", label: "Ascending" },
                  { value: "desc", label: "Descending" },
                ]}
                selectedKey={sortDirection}
                onSelectionChange={(key) => {
                  if (typeof key === "string") {
                    handleSortingChange([{ id: sortKey, desc: key === "desc" }]);
                  }
                }}
              />
              <CphSelect
                label="Status"
                options={[
                  { value: "all", label: "All statuses" },
                  ...STATUS_VALUES.map((item) => ({ value: item, label: item })),
                ]}
                selectedKey={statusFilter}
                onSelectionChange={(key) => {
                  if (typeof key === "string") updateFilters(search, key, collectionFilter);
                }}
              />
              <CphSelect
                label="Collection"
                options={[
                  { value: "all", label: "All collections" },
                  ...collections.map((item) => ({ value: item, label: item })),
                ]}
                selectedKey={collectionFilter}
                onSelectionChange={(key) => {
                  if (typeof key === "string") updateFilters(search, statusFilter, key);
                }}
              />
            </CphSortFilterSheet>
          </div>
        )}
      </div>
    </CphProvider>
  );
}
