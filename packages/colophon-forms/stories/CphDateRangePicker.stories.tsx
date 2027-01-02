import type { Meta, StoryObj } from "@storybook/react";

import { CphDateRangePicker } from "../src";

const meta: Meta<typeof CphDateRangePicker> = {
  title: "Colophon/Forms/CphDateRangePicker",
  component: CphDateRangePicker,
  args: { label: "Review window" },
};
export default meta;
type S = StoryObj<typeof CphDateRangePicker>;
export const Default: S = {};
