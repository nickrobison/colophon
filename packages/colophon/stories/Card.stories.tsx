import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, within } from "storybook/test";

import { CphInquiryCard } from "../src/components/Card/CphInquiryCard";
const meta: Meta<typeof CphInquiryCard> = {
  title: "Colophon/InquiryCard",
  component: CphInquiryCard,
};
export default meta;
export const Default: StoryObj<typeof CphInquiryCard> = {
  args: {
    id: "KPL-041",
    title: "The observable roots of civic order",
    owner: "Ada Mercer",
    sources: 128,
    stageLabel: "Synthesis",
    note: "Corpus supports comparison.",
    concepts: ["Empiricism", "Civic order"],
    index: 0,
    updated: "12 min ago",
    stages: ["done", "done", "done", "progress", "todo"],
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Read note" }));
    await expect(c.getByText("Corpus supports comparison.")).toBeVisible();
  },
};
export const Featured: StoryObj<typeof CphInquiryCard> = {
  args: {
    ...Default.args,
    featured: true,
    concepts: ["Empiricism", "Civic order", "Public utility"],
  },
};
