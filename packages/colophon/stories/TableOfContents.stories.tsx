import type { Meta, StoryObj } from "@storybook/react";

import { CphTableOfContents } from "../src/components/TableOfContents/CphTableOfContents";

const meta: Meta<typeof CphTableOfContents> = {
  title: "Colophon/TableOfContents",
  component: CphTableOfContents,
  args: {
    items: [
      { id: "field-anatomy", label: "01 · Field anatomy" },
      { id: "field-states", label: "02 · States" },
      { id: "autosave", label: "03 · Autosave" },
      { id: "explicit-save", label: "04 · Explicit save" },
    ],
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
type S = StoryObj<typeof CphTableOfContents>;

export const Default: S = {};
export const CustomHeading: S = {
  args: { heading: "Contents", ariaLabel: "Page sections" },
};
export const WithOnSelect: S = {
  args: {
    onSelect: (event) => {
      event.preventDefault();
    },
  },
};
