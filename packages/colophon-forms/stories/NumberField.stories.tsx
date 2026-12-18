import type { Meta, StoryObj } from "@storybook/react";

import { CphNumberField } from "../src";

const meta: Meta<typeof CphNumberField> = {
  title: "Colophon/Forms/CphNumberField",
  component: CphNumberField,
  args: { label: "Quantity" },
};
export default meta;
type S = StoryObj<typeof CphNumberField>;

export const Default: S = {};

export const WithSteppers: S = { args: { steppers: true } };

export const WithHelp: S = { args: { help: "Enter a whole number." } };

export const WithConstraints: S = {
  args: { min: 1, max: 9, step: 2, defaultValue: 0 },
};

export const Disabled: S = { args: { isDisabled: true } };

export const ReadOnly: S = { args: { isReadOnly: true } };
