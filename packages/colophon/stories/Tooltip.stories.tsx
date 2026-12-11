import type { Meta, StoryObj } from "@storybook/react";
import type { Placement } from "react-aria-components";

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

const iconTrigger = (
  <CphButton variant="icon" aria-label="Graph explorer">
    <span aria-hidden>◎</span>
  </CphButton>
);

export const IconTrigger: S = {
  args: {
    content: "Open the graph explorer",
    children: iconTrigger,
  },
};

function placementStory(placement: Placement, content: string): S {
  return { args: { content, placement } };
}

export const Top: S = placementStory("top", "Appears above the trigger");
export const Bottom: S = placementStory("bottom", "Appears below the trigger");
export const Left: S = placementStory("left", "Appears to the left of the trigger");
export const Right: S = placementStory("right", "Appears to the right of the trigger");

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
