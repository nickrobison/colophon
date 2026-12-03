import { CphProvider } from "@nickrobison/colophon";
import type { Meta, StoryObj } from "@storybook/react";

import { CphChartLegend } from "../src/index";

const meta: Meta<typeof CphChartLegend> = {
  title: "Components/Charts/CphChartLegend",
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof CphChartLegend>;

const visibleSeries = [
  { key: "sources", label: "Sources", color: "#33526e" },
  { key: "concepts", label: "Concepts", color: "#3f7d7a" },
  { key: "relationships", label: "Relationships", color: "#b98a3a" },
];

export const Default: Story = {
  render: (args) => <CphChartLegend {...args} />,
  args: { series: visibleSeries },
};

export const Hidden: Story = {
  render: () => (
    <CphChartLegend
      series={[
        { key: "sources", label: "Sources", color: "#33526e" },
        { key: "concepts", label: "Concepts", color: "#3f7d7a", visible: false },
        { key: "relationships", label: "Relationships", color: "#b98a3a" },
      ]}
    />
  ),
};

export const Dark: Story = {
  render: (args) => (
    <CphProvider defaultTheme="dark">
      <CphChartLegend {...args} />
    </CphProvider>
  ),
  args: { series: visibleSeries },
};
