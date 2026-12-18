import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, within } from "storybook/test";

import { CphCollapsibleSidebar } from "../src/components/CollapsibleSidebar/CollapsibleSidebar";

const meta: Meta<typeof CphCollapsibleSidebar> = {
  title: "Colophon/CollapsibleSidebar",
  component: CphCollapsibleSidebar,
  args: {
    header: "Workspace",
    actions: <span>3 items</span>,
    children: <div>Content</div>,
  },
};
export default meta;
type S = StoryObj<typeof CphCollapsibleSidebar>;

export const Expanded: S = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const trigger = c.getByRole("button", { name: /Workspace/ });
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  },
};

export const Collapsed: S = {
  args: { defaultCollapsed: true },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const trigger = c.getByRole("button", { name: /Workspace/ });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
  },
};
