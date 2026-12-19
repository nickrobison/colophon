import type { Meta, StoryObj } from "@storybook/react";
import type { RowData, Table } from "@tanstack/react-table";

import { CphTableSummary } from "../src/components/Summary/CphTableSummary";
import type { CphTableFeatures } from "../src/table/features";

const mockTable = {
  getAllLeafColumns: () => [
    {
      id: "source",
      getIsVisible: () => true,
      getIsPinned: () => "start",
      columnDef: { meta: {} },
      getAggregationValue: () => undefined,
    },
    {
      id: "collection",
      getIsVisible: () => true,
      getIsPinned: () => false,
      columnDef: {
        meta: {
          summaryContent: ({
            filteredCount,
            totalCount,
          }: {
            filteredCount: number;
            totalCount?: number;
          }) =>
            totalCount !== undefined && filteredCount !== totalCount
              ? `of ${totalCount} total · filtered`
              : "All sources · all pages",
        },
      },
      getAggregationValue: () => undefined,
    },
    {
      id: "links",
      getIsVisible: () => true,
      getIsPinned: () => false,
      columnDef: {
        meta: { aggregate: "sum", aggregateCaption: "sum", numeric: true },
      },
      getAggregationValue: () => 1204,
    },
    {
      id: "confidence",
      getIsVisible: () => true,
      getIsPinned: () => false,
      columnDef: {
        meta: { aggregate: "mean", aggregateCaption: "average", numeric: true },
      },
      getAggregationValue: () => 87,
    },
  ],
  getFilteredRowModel: () => ({ rows: [{}, {}, {}] }),
} as unknown as Table<CphTableFeatures, RowData>;

const meta: Meta<typeof CphTableSummary> = {
  title: "Components/Table/CphTableSummary",
  component: CphTableSummary,
  args: {
    table: mockTable,
    showSummary: true,
    totalCount: 128,
    summaryLabel: ({ filteredCount }: { filteredCount: number }) =>
      `Total ${filteredCount} sources`,
  },
  decorators: [
    (Story) => (
      <table className="cph-table">
        <Story />
      </table>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof CphTableSummary>;

export const Default: Story = {};
export const StandardLabel: Story = { args: { summaryLabel: undefined } };
