import type { Meta, StoryObj } from "@storybook/react";
import { useState, type ReactElement } from "react";
import { expect, userEvent, within } from "storybook/test";

import { CphTabs, type CphTabItem } from "../src";

const tabs: CphTabItem[] = [
  { id: "single", label: "Single file", content: "Upload a single metadata file to begin." },
  { id: "bulk", label: "Bulk directory", content: "Drop a directory of files to import in bulk." },
];

const meta: Meta<typeof CphTabs> = {
  title: "Colophon/Forms/CphTabs",
  component: CphTabs,
  args: { tabs, "aria-label": "Import mode" },
};
export default meta;
type S = StoryObj<typeof CphTabs>;

/**
 * Two tabs with a default selection. Play-free: the E2E suite drives this story.
 */
export const Default: S = {
  args: { tabs, "aria-label": "Import mode" },
};

/**
 * Controlled switch: the parent owns the selected id via `value` + `onChange`.
 */
function ControlledTabs(): ReactElement {
  const [selected, setSelected] = useState("single");
  return <CphTabs tabs={tabs} value={selected} onChange={setSelected} aria-label="Import mode" />;
}

export const Controlled: S = {
  render: () => <ControlledTabs />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText("Upload a single metadata file to begin.")).toBeVisible();

    await userEvent.click(c.getByRole("tab", { name: "Bulk directory" }));
    await expect(c.getByText("Drop a directory of files to import in bulk.")).toBeVisible();
    await expect(c.getByRole("tab", { name: "Bulk directory" })).toHaveAttribute(
      "data-selected",
      "true",
    );
  },
};
