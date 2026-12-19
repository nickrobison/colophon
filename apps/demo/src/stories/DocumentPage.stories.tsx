import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, waitFor, within } from "storybook/test";

import { DocumentPage } from "../pages/DocumentPage";

const meta: Meta<typeof DocumentPage> = {
  title: "Demo/DocumentPage",
  component: DocumentPage,
  tags: ["autodocs"],
};
export default meta;
type Story = StoryObj<typeof DocumentPage>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await waitFor(
      () => expect(canvas.getByRole("navigation", { name: "Page navigation" })).toBeVisible(),
      { timeout: 5000 },
    );
    const pageNav = canvas.getByRole("navigation", { name: "Page navigation" });
    const pageIndicator = within(pageNav).getByRole("status");
    await waitFor(() => expect(pageIndicator).toHaveTextContent("Page 1 of 3"), { timeout: 5000 });
    await userEvent.click(within(pageNav).getByRole("button", { name: "Next page" }));
    await waitFor(() => expect(pageIndicator).toHaveTextContent("Page 2 of 3"));
    await userEvent.click(within(pageNav).getByRole("button", { name: "Previous page" }));
    await waitFor(() => expect(pageIndicator).toHaveTextContent("Page 1 of 3"));

    const zoomGroup = canvas.getByRole("group", { name: "Zoom" });
    const zoomLevel = within(zoomGroup).getByRole("status");
    const initialZoom = zoomLevel.textContent;
    await userEvent.click(within(zoomGroup).getByRole("button", { name: "Zoom in" }));
    await waitFor(() => expect(zoomLevel.textContent).not.toBe(initialZoom));
  },
};
