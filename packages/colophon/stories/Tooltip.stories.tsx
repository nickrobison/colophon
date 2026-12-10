import type { Meta, StoryObj } from "@storybook/react";

import { CphButton } from "../src/components/Button/CphButton";
import { CphTooltip } from "../src/components/Tooltip/CphTooltip";
import { CphProvider } from "../src/theme/CphProvider";

const meta: Meta<typeof CphTooltip> = {
  title: "Colophon/CphTooltip",
  component: CphTooltip,
  args: {
    content: "Open the graph explorer",
    children: <CphButton variant="secondary">Graph explorer</CphButton>,
  },
};
export default meta;
type S = StoryObj<typeof CphTooltip>;

export const Default: S = {};

export const IconTrigger: S = {
  args: {
    content: "Open the graph explorer",
    children: (
      <CphButton variant="icon" aria-label="Graph explorer">
        <span aria-hidden>◎</span>
      </CphButton>
    ),
  },
};

export const Top: S = {
  args: { content: "Appears above the trigger", placement: "top" },
};

export const Bottom: S = {
  args: { content: "Appears below the trigger", placement: "bottom" },
};

export const Left: S = {
  args: { content: "Appears to the left of the trigger", placement: "left" },
};

export const Right: S = {
  args: { content: "Appears to the right of the trigger", placement: "right" },
};

export const Delayed: S = {
  args: { content: "Appears after one second", delay: 1000 },
};

export const Dark: S = {
  render: (args) => (
    <CphProvider defaultTheme="dark">
      <CphTooltip {...args} />
    </CphProvider>
  ),
};
