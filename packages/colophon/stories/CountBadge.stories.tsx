import type { Meta, StoryObj } from "@storybook/react";

import { CphCountBadge } from "../src/components/CountBadge/CphCountBadge";

const meta: Meta<typeof CphCountBadge> = {
  title: "Colophon/CountBadge",
  component: CphCountBadge,
};
export default meta;

export const WithCount: StoryObj<typeof CphCountBadge> = {
  args: { count: 3, children: "Notifications" },
};
export const WithoutCount: StoryObj<typeof CphCountBadge> = {
  args: { children: "Notifications" },
};
