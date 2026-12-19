import type { Meta, StoryObj } from "@storybook/react";

import {
  CphTableSummary,
  type CphTableSummaryLabel,
} from "../src/components/Summary/CphTableSummary";
import { cphColumnHelper, type CphTableSummaryContext } from "../src/table/column";
import { useCphTable } from "../src/table/useCphTable";

type SummaryRow = {
  id: string;
  source: string;
  links: number;
  confidence: number;
};

const data: SummaryRow[] = [
  { id: "alpha", source: "Alpha Register", links: 420, confidence: 82 },
  { id: "beta", source: "Beta Index", links: 630, confidence: 87 },
  { id: "gamma", source: "Gamma File", links: 154, confidence: 92 },
];

const helper = cphColumnHelper<SummaryRow>();
const columns = helper.columns([
  helper.accessor("source", {
    header: "Source",
    meta: {
      summaryContent: ({ filteredCount, totalCount }: CphTableSummaryContext) =>
        totalCount !== undefined && filteredCount !== totalCount
          ? `of ${totalCount} total · filtered`
          : "All sources · all pages",
    },
  }),
  helper.accessor("links", {
    header: "Links",
    meta: { aggregate: "sum", aggregateCaption: "sum", numeric: true },
  }),
  helper.accessor("confidence", {
    header: "Confidence",
    meta: { aggregate: "mean", aggregateCaption: "average", numeric: true },
  }),
]);

interface SummarySurfaceProps {
  showSummary?: boolean;
  totalCount?: number;
  summaryLabel?: CphTableSummaryLabel;
}

function SummarySurface({
  showSummary = true,
  totalCount,
  summaryLabel,
}: Readonly<SummarySurfaceProps>) {
  const table = useCphTable({ data, columns });
  return (
    <table className="cph-table">
      <CphTableSummary
        table={table}
        showSummary={showSummary}
        {...(totalCount === undefined ? {} : { totalCount })}
        {...(summaryLabel === undefined ? {} : { summaryLabel })}
      />
    </table>
  );
}

const meta: Meta<typeof SummarySurface> = {
  title: "Components/Table/CphTableSummary",
  component: SummarySurface,
  args: {
    showSummary: true,
    totalCount: 128,
    summaryLabel: (context: CphTableSummaryContext) => `Total ${context.filteredCount} sources`,
  },
};
export default meta;
type Story = StoryObj<typeof SummarySurface>;

export const Default: Story = {};
export const StandardLabel: Story = { args: { summaryLabel: undefined } };
