import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "react-aria-components";

import { CphSortFilterSheet } from "../src/components/SortFilterSheet/CphSortFilterSheet";

const meta: Meta<typeof CphSortFilterSheet> = {
  title: "Components/Table/CphSortFilterSheet",
  component: CphSortFilterSheet,
  args: {
    trigger: <button type="button">Sort & Filter</button>,
    children: <p>Filter and sort controls live here.</p>,
  },
};
export default meta;
type Story = StoryObj<typeof CphSortFilterSheet>;

export const Default: Story = {};
export const WithCustomActions: Story = {
  args: {
    defaultOpen: true,
    actions: (
      <>
        <Button>Clear all filters</Button>
        <Button slot="close">Apply filters</Button>
      </>
    ),
  },
};
