import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, within } from "storybook/test";

import { DashboardPage } from "../pages/DashboardPage";

const meta: Meta<typeof DashboardPage> = {
  title: "Demo/DashboardPage",
  component: DashboardPage,
  tags: ["autodocs"],
};
export default meta;
type Story = StoryObj<typeof DashboardPage>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByText(/The corpus now supports a direct comparison/)).toBeVisible();
    await userEvent.click(canvas.getAllByRole("button", { name: "Close note" })[0]!);
    await expect(
      canvas.queryByText(/The corpus now supports a direct comparison/),
    ).not.toBeInTheDocument();
    await userEvent.click(canvas.getAllByRole("button", { name: "Read note" })[0]!);
    await expect(canvas.getByText(/The corpus now supports a direct comparison/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Table view" }));
    await expect(canvas.getByRole("grid", { name: "Inquiries" })).toBeVisible();
    await userEvent.click(canvas.getByRole("radio", { name: "Dense density" }));
    await expect(canvas.getByRole("listbox", { name: "Workspace" })).toBeVisible();
  },
};
