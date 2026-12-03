import { CphProvider } from "@nickrobison/colophon";
import type { Meta, StoryObj } from "@storybook/react";

import { CphChartFrame } from "../src/index";

const meta: Meta<typeof CphChartFrame> = {
  title: "Components/Charts/CphChartFrame",
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof CphChartFrame>;

export const Default: Story = {
  render: (args) => (
    <CphChartFrame {...args}>
      <p>plot</p>
    </CphChartFrame>
  ),
  args: {
    index: "A / Time series",
    title: "Sources indexed",
    description: "Change over the selected period. Focus a point for its exact value.",
  },
};

export const WithoutIndex: Story = {
  render: () => <CphChartFrame title="A chart without an index" />,
};

export const Dark: Story = {
  render: (args) => (
    <CphProvider defaultTheme="dark">
      <CphChartFrame {...args}>
        <p>plot</p>
      </CphChartFrame>
    </CphProvider>
  ),
  args: {
    index: "A / Time series",
    title: "Sources indexed",
    description: "Change over the selected period. Focus a point for its exact value.",
  },
};
