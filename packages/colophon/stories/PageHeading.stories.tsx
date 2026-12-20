import type { Meta, StoryObj } from "@storybook/react";

import { CphButton } from "../src/components/Button/CphButton";
import { CphPageHeading } from "../src/components/PageHeading/CphPageHeading";

const meta: Meta<typeof CphPageHeading> = {
  title: "Colophon/PageHeading",
  component: CphPageHeading,
  args: {
    eyebrow: "Research intelligence / 04 June 2025",
    title: "The shape of your knowledge.",
    description: "Trace the ideas, people, and evidence moving through your research corpus.",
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
type S = StoryObj<typeof CphPageHeading>;

export const Default: S = {};
export const Hero: S = {
  args: {
    size: "hero",
  },
};
export const WithActions: S = {
  args: {
    actions: (
      <div style={{ display: "flex", gap: "0.5rem" }}>
        <CphButton variant="text">30 days</CphButton>
        <CphButton variant="text">Quarter</CphButton>
        <CphButton variant="text">All time</CphButton>
      </div>
    ),
  },
};
