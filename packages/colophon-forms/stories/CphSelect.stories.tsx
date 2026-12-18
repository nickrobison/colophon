import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, within } from "storybook/test";

import { CphSelect } from "../src";

const options = [
  { value: "working", label: "Working inquiry" },
  { value: "formal", label: "Formal research programme" },
  { value: "review", label: "Literature review" },
];

const meta: Meta<typeof CphSelect> = {
  title: "Colophon/Forms/CphSelect",
  component: CphSelect,
  args: { label: "Inquiry type", options },
};
export default meta;
type S = StoryObj<typeof CphSelect>;

export const Default: S = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    // React Aria portals the ListBox to document.body, outside the story
    // canvas, so canvas-scoped queries cannot see the options.
    const page = within(canvasElement.ownerDocument.body);
    const trigger = c.getByLabelText("Inquiry type");
    await userEvent.click(trigger);
    const option = await page.findByRole("option", { name: "Literature review" });
    await userEvent.click(option);
    await expect(trigger).toHaveTextContent("Literature review");
  },
};

export const Compact: S = { args: { variant: "compact" } };

export const Disabled: S = {
  args: { isDisabled: true },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByLabelText("Inquiry type")).toBeDisabled();
  },
};

export const WithHelp: S = { args: { help: "Choose the category that best fits your inquiry." } };

export const Optional: S = { args: { marker: "optional" } };

export const Invalid: S = { args: { isInvalid: true } };
