import type { Meta, StoryObj } from "@storybook/react";

import { CphSheet } from "../src/components/Sheet/CphSheet";

const meta: Meta<typeof CphSheet> = { title: "Colophon/Sheet", component: CphSheet };
export default meta;

export const Open: StoryObj<typeof CphSheet> = {
  args: { isOpen: true, children: "Pane body" },
};
export const Uncontrolled: StoryObj<typeof CphSheet> = {
  args: { defaultOpen: true, children: "Pane body" },
};
