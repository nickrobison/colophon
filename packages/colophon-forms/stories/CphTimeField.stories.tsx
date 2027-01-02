import type { Meta, StoryObj } from "@storybook/react";

import { CphTimeField } from "../src";

const meta: Meta<typeof CphTimeField> = {
  title: "Colophon/Forms/CphTimeField",
  component: CphTimeField,
  args: { label: "Reminder time" },
};
export default meta;
type S = StoryObj<typeof CphTimeField>;
export const Default: S = {};
