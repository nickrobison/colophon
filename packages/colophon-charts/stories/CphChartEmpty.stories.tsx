import type { Meta, StoryObj } from "@storybook/react";

import { CphChartEmpty } from "../src/index";

const meta: Meta<typeof CphChartEmpty> = {
  title: "Components/Charts/CphChartEmpty",
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof CphChartEmpty>;

export const Line: Story = {
  render: () => <CphChartEmpty label="No sources indexed yet" chartType="line" />,
};

export const Bar: Story = {
  render: () => <CphChartEmpty label="No sources in this view" chartType="bar" />,
};

export const Donut: Story = {
  render: () => <CphChartEmpty label="No sources in this view" chartType="donut" />,
};

export const Scatter: Story = {
  render: () => <CphChartEmpty label="No sources with both metrics" chartType="scatter" />,
};

export const Heatmap: Story = {
  render: () => <CphChartEmpty label="No annotations this period" chartType="heatmap" />,
};

export const Combo: Story = {
  render: () => <CphChartEmpty label="No sources in this view" chartType="combo" />,
};
