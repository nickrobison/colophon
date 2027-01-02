import type { Meta, StoryObj } from "@storybook/react";

import { CphRangeCalendar } from "../src";

const meta: Meta<typeof CphRangeCalendar> = {
  title: "Colophon/RangeCalendar",
  component: CphRangeCalendar,
  args: { "aria-label": "Calendar range" },
};
export default meta;
type S = StoryObj<typeof CphRangeCalendar>;
export const Default: S = {};
