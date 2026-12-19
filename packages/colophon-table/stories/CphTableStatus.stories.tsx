import type { Meta, StoryObj } from "@storybook/react";

import { CphTableStatus } from "../src/components/TableStatus/CphTableStatus";

const meta: Meta<typeof CphTableStatus> = {
  title: "Components/Table/CphTableStatus",
  component: CphTableStatus,
  args: {
    count: 128,
    total: 128,
    itemSingular: "source",
    itemPlural: "sources",
    hint: "Click a heading to sort · a source to unfold",
  },
  decorators: [
    (Story) => (
      <div style={{ padding: "2rem" }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof CphTableStatus>;

export const Default: Story = {};
export const FilteredAndSelected: Story = {
  args: {
    count: 42,
    total: 128,
    selectedCount: 3,
    hasFilters: true,
    onClearFilters: () => {},
    onClearSelection: () => {},
  },
};
export const Loading: Story = {
  args: { isLoading: true },
};
export const CustomCopy: Story = {
  args: {
    count: 42,
    total: 128,
    hasFilters: true,
    itemSingular: "record",
    itemPlural: "records",
    formatFilteredCount: (count, total, label) => `${count} of ${total} ${label}`,
    clearFiltersLabel: "Reset filters",
    onClearFilters: () => {},
  },
};
