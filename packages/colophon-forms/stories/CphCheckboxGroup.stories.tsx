import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, within } from "storybook/test";

import { CphCheckbox, CphCheckboxGroup } from "../src";

const meta: Meta<typeof CphCheckboxGroup> = {
  title: "Colophon/Forms/CphCheckboxGroup",
  component: CphCheckboxGroup,
  args: {
    legend: "Indexing options",
    children: (
      <>
        <CphCheckbox
          label="Resolve citations automatically"
          description="Suggest matching records while sources are added."
          name="citations"
        />
        <CphCheckbox
          label="Search external archives"
          description="Include partner catalogues in discovery results."
          name="archives"
        />
      </>
    ),
  },
};
export default meta;
type S = StoryObj<typeof CphCheckboxGroup>;

export const Default: S = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("group", { name: "Indexing options" })).toBeVisible();
    const citations = c.getByRole("checkbox", { name: "Resolve citations automatically" });
    await expect(citations).not.toBeChecked();
    await userEvent.click(citations);
    await expect(citations).toBeChecked();
    await expect(c.getByRole("checkbox", { name: "Search external archives" })).toBeVisible();
  },
};
export const Disabled: S = {
  args: { isDisabled: true },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(
      c.getByRole("checkbox", { name: "Resolve citations automatically" }),
    ).toBeDisabled();
  },
};
export const WithHelpAndError: S = {
  args: {
    help: "Choose what to include in discovery.",
    errorMessage: "Select at least one option.",
  },
};
