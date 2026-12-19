import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, waitFor, within } from "storybook/test";

import { TablesPage } from "../pages/TablesPage";

const meta: Meta<typeof TablesPage> = {
  title: "Demo/TablesPage",
  component: TablesPage,
  tags: ["autodocs"],
};
export default meta;
type Story = StoryObj<typeof TablesPage>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.type(
      canvas.getByRole("searchbox", { name: "Search table" }),
      "Logic of Scientific",
    );
    await waitFor(() =>
      expect(canvas.getByRole("status")).toHaveTextContent("4 sources of 128 total"),
    );

    await userEvent.click(
      canvas.getByRole("checkbox", { name: "Select The Logic of Scientific Discovery" }),
    );
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "4 sources of 128 total · 1 selected",
    );

    await userEvent.click(canvas.getByRole("button", { name: "Clear search" }));
    await waitFor(() =>
      expect(canvas.getByRole("status")).toHaveTextContent("128 sources in the register"),
    );

    const linksHeader = canvas.getByRole("columnheader", { name: /Links/ });
    await userEvent.click(within(linksHeader).getByRole("button", { name: "Sort ascending" }));
    await expect(linksHeader).toHaveAttribute("aria-sort", "ascending");
  },
};
