import type { Meta, StoryObj } from "@storybook/react";

import { CphCalendar } from "../src";

const meta: Meta<typeof CphCalendar> = {
  title: "Colophon/Calendar",
  component: CphCalendar,
  args: { "aria-label": "Calendar" },
};
export default meta;
type S = StoryObj<typeof CphCalendar>;
export const Default: S = {};
