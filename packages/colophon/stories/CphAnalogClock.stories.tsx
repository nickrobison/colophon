import type { Meta, StoryObj } from "@storybook/react";

import { CphAnalogClock } from "../src";

const meta: Meta<typeof CphAnalogClock> = {
  title: "Colophon/AnalogClock",
  component: CphAnalogClock,
};
export default meta;
type S = StoryObj<typeof CphAnalogClock>;
export const Default: S = {};
