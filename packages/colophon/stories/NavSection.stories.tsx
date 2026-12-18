import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, within } from "storybook/test";

import { CphNavMenu } from "../src/components/Nav/NavMenu";
import { CphNavSection } from "../src/components/Nav/NavSection";
const meta: Meta<typeof CphNavSection> = {
  title: "Colophon/Navigation/NavSection",
  component: CphNavSection,
  args: {
    title: "Workspace",
    children: (
      <CphNavMenu
        aria-label="Workspace"
        items={[
          { id: "overview", label: "Overview", icon: "grid" },
          { id: "explore", label: "Explore", icon: "compass" },
        ]}
      />
    ),
  },
};
export default meta;
type S = StoryObj<typeof CphNavSection>;
export const Default: S = {
  render: (a) => (
    <div className="cph-sidebar" style={{ position: "static", width: "15.5rem", height: "auto" }}>
      <div style={{ padding: 0 }}>
        <CphNavSection {...a} />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const trigger = c.getByRole("button", { name: /Workspace/ });
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  },
};
export const Collapsed: S = {
  args: { defaultExpanded: false },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const trigger = c.getByRole("button", { name: /Workspace/ });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  },
};
