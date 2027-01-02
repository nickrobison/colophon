import type { Meta, StoryObj } from "@storybook/react";

import { CphDigitalClock } from "../src";

const meta: Meta<typeof CphDigitalClock> = {
  title: "Colophon/DigitalClock",
  component: CphDigitalClock,
};
export default meta;
type S = StoryObj<typeof CphDigitalClock>;
export const Default: S = {};
