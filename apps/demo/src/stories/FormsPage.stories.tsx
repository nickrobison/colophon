import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, waitFor, within } from "storybook/test";

import { FormsPage } from "../pages/FormsPage";

const meta: Meta<typeof FormsPage> = {
  title: "Demo/FormsPage",
  component: FormsPage,
  tags: ["autodocs"],
};
export default meta;
type Story = StoryObj<typeof FormsPage>;
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);

    await userEvent.type(c.getByRole("textbox", { name: "Default keyword" }), " guide");
    await waitFor(() => expect(c.getByText("Saving…")).toBeVisible(), { timeout: 5000 });
    await waitFor(() => expect(c.getByText("Saved")).toBeVisible(), { timeout: 5000 });

    await userEvent.click(c.getByRole("button", { name: "Save & continue" }));
    await waitFor(
      () => expect(c.getByRole("heading", { name: "2 fields need attention" })).toBeVisible(),
      { timeout: 3000 },
    );
    await expect(
      c.getByRole("link", { name: "Add a working title before saving the inquiry." }),
    ).toHaveAttribute("href", "#title-field");
    await expect(
      c.getByRole("link", {
        name: "Add a short abstract describing the question you will investigate.",
      }),
    ).toHaveAttribute("href", "#abstract-field");

    await userEvent.type(
      c.getByRole("textbox", { name: "Working title" }),
      "The observable roots of civic order",
    );
    await userEvent.type(
      c.getByRole("textbox", { name: "Abstract" }),
      "This inquiry traces how observational methods shaped civic reasoning.",
    );
    await userEvent.click(c.getByRole("button", { name: "Save & continue" }));
    await waitFor(() => expect(c.getByText("Inquiry saved.")).toBeVisible(), { timeout: 3000 });
  },
};
