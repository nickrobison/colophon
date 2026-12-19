import type { Meta, StoryObj } from "@storybook/react";

import { CphMetroProgress } from "../src/components/MetroProgress/CphMetroProgress";

const meta: Meta<typeof CphMetroProgress> = {
  title: "Colophon/MetroProgress",
  component: CphMetroProgress,
  args: {
    label: "Synthesis",
    stages: ["done", "done", "done", "progress", "todo"],
  },
  decorators: [
    (Story) => (
      <div style={{ padding: "2rem", maxWidth: "24rem" }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;
type S = StoryObj<typeof CphMetroProgress>;

export const Default: S = {};
export const Complete: S = {
  args: { label: "Complete", stages: ["done", "done", "done", "done", "done"] },
};
export const Early: S = {
  args: { label: "Collection", stages: ["done", "progress", "todo", "todo", "todo"] },
};
