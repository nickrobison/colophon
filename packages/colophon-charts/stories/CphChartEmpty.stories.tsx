import type { Meta, StoryObj } from "@storybook/react";

import { CphChartEmpty } from "../src/index";

const meta: Meta<typeof CphChartEmpty> = {
  title: "Components/Charts/CphChartEmpty",
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof CphChartEmpty>;

export const Line: Story = {
  render: () => <CphChartEmpty label="No sources indexed yet" chartShape="line" />,
};

export const Bar: Story = {
  render: () => <CphChartEmpty label="No sources in this view" chartShape="bar" />,
};

export const Donut: Story = {
  render: () => <CphChartEmpty label="No sources in this view" chartShape="donut" />,
};

export const Scatter: Story = {
  render: () => <CphChartEmpty label="No sources with both metrics" chartShape="scatter" />,
};

export const Heatmap: Story = {
  render: () => <CphChartEmpty label="No annotations this period" chartShape="heatmap" />,
};
