import type { Meta, StoryObj } from "@storybook/react";

import { CphBadge } from "../src/components/Badge/Badge";
import { CphSectionHeading } from "../src/components/SectionHeading/CphSectionHeading";

const meta: Meta<typeof CphSectionHeading> = {
  title: "Colophon/SectionHeading",
  component: CphSectionHeading,
  args: {
    index: "01 / Field anatomy",
    title: "The field, composed",
    description:
      "Labels remain visible. Help precedes the control; examples belong in placeholders.",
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
type S = StoryObj<typeof CphSectionHeading>;

export const Default: S = {};
export const WithMeta: S = {
  args: {
    meta: <CphBadge>4 of 18</CphBadge>,
  },
};
export const LevelThree: S = {
  args: { level: 3, index: undefined, title: "Density, without noise." },
};
