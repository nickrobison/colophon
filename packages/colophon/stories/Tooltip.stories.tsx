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

export const Placements: S = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--cph-space-6)" }}>
      {(["top", "bottom", "left", "right"] as const).map((placement) => (
        <CphTooltip
          key={placement}
          {...args}
          placement={placement}
          content={`${placement} placement`}
        >
          <CphButton variant="text">{placement}</CphButton>
        </CphTooltip>
      ))}
    </div>
  ),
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
