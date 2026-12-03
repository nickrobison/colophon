import type { Meta, StoryObj } from "@storybook/react";

import { CphChartSkeleton } from "../src/index";

const meta: Meta<typeof CphChartSkeleton> = {
  title: "Components/Charts/CphChartSkeleton",
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof CphChartSkeleton>;

export const Line: Story = {
  render: () => <CphChartSkeleton chartShape="line" />,
};

export const Bar: Story = {
  render: () => <CphChartSkeleton chartShape="bar" />,
};

export const Donut: Story = {
  render: () => <CphChartSkeleton chartShape="donut" />,
};

export const Scatter: Story = {
  render: () => <CphChartSkeleton chartShape="scatter" />,
};

export const Heatmap: Story = {
  render: () => <CphChartSkeleton chartShape="heatmap" />,
};
