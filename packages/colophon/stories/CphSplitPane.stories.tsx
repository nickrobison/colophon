import type { Meta, StoryObj } from "@storybook/react";

import { CphSplitPane } from "../src/components/Layout/CphSplitPane";

const meta: Meta<typeof CphSplitPane> = {
  title: "Colophon/CphSplitPane",
  component: CphSplitPane,
  args: {
    primaryPercent: 50,
    "aria-label": "Editor split",
  },
};

export default meta;
type S = StoryObj<typeof CphSplitPane>;

export const Default: S = {};

export const ClampedAtMin: S = {
  args: {
    primaryPercent: 15,
  },
};

export const ClampedAtMax: S = {
  args: {
    primaryPercent: 70,
  },
};

export const KeyboardResize: S = {
  args: {
    primaryPercent: 40,
  },
};
