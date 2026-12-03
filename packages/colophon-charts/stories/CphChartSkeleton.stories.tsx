import { CphProvider } from "@nickrobison/colophon";
import type { Meta, StoryObj } from "@storybook/react";

import { CphChartSkeleton } from "../src/index";

const meta: Meta<typeof CphChartSkeleton> = {
  title: "Components/Charts/CphChartSkeleton",
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof CphChartSkeleton>;

export const Line: Story = {
  render: () => <CphChartSkeleton chartType="line" />,
};

export const Bar: Story = {
  render: () => <CphChartSkeleton chartType="bar" />,
};

export const Donut: Story = {
  render: () => <CphChartSkeleton chartType="donut" />,
};

export const Scatter: Story = {
  render: () => <CphChartSkeleton chartType="scatter" />,
};

export const Heatmap: Story = {
  render: () => <CphChartSkeleton chartType="heatmap" rows={3} columns={6} />,
};

export const Combo: Story = {
  render: () => <CphChartSkeleton chartType="combo" />,
};

export const Dark: Story = {
  render: () => (
    <CphProvider defaultTheme="dark">
      <CphChartSkeleton chartType="line" />
    </CphProvider>
  ),
};
