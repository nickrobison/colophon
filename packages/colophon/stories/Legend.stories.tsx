import type { Meta, StoryObj } from "@storybook/react";

import { CphLegend } from "../src/components/Legend/CphLegend";

const meta: Meta<typeof CphLegend> = {
  title: "Colophon/Legend",
  component: CphLegend,
  args: {
    ariaLabel: "Graph legend",
    items: [
      { id: "primary", label: "Highlighted cluster", marker: "dot", tone: "primary" },
      { id: "adjacent", label: "Adjacent concept", marker: "dot" },
    ],
  },
  decorators: [
    (Story) => (
      <div style={{ padding: "2rem" }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;
type S = StoryObj<typeof CphLegend>;

export const DotLegend: S = {};
export const StopLegend: S = {
  args: {
    ariaLabel: "Progress legend",
    items: [
      { id: "done", label: "Done", marker: "stop", tone: "done" },
      { id: "progress", label: "In progress", marker: "stop", tone: "progress" },
      { id: "todo", label: "To do", marker: "stop", tone: "todo" },
    ],
  },
};
