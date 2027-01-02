import type { Meta, StoryObj } from "@storybook/react";

import { CphDatePicker } from "../src";

const meta: Meta<typeof CphDatePicker> = {
  title: "Colophon/Forms/CphDatePicker",
  component: CphDatePicker,
  args: { label: "Start date" },
};
export default meta;
type S = StoryObj<typeof CphDatePicker>;
export const Default: S = {};
