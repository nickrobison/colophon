import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, waitFor, within } from "storybook/test";

import { App } from "./App";

const meta: Meta<typeof App> = {
  title: "Demo/Knowledge Dashboard",
  component: App,
  parameters: { layout: "fullscreen" },
};
export default meta;
type S = StoryObj<typeof App>;

export const Dashboard: S = {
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

export const CardsView: S = { name: "Dashboard / Cards view" };

export const Routing: S = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const doc = canvasElement.ownerDocument;
    const win = doc?.defaultView;
    if (!doc || !win) {
      throw new Error("Unable to resolve the story document window.");
    }

    // An unknown hash keeps the current route (the dashboard stays mounted).
    win.location.hash = "field-anatomy";
    await expect(canvas.getByText("The shape of your knowledge.")).toBeVisible();
    await expect(canvas.queryByText("Forms for thoughtful work.")).not.toBeInTheDocument();

    // A known route hash opens the Forms page.
    win.location.hash = "forms";
    await waitFor(() => expect(canvas.getByText("Forms for thoughtful work.")).toBeVisible());

    // Clicking a table-of-contents entry scrolls within the Forms page
    // and does not change the route.
    await userEvent.click(canvas.getByRole("link", { name: "01 · Field anatomy" }));
    await waitFor(() => expect(canvas.getByText("Forms for thoughtful work.")).toBeVisible());
    await expect(win.location.hash).toBe("#forms");
    await expect(doc.getElementById("field-anatomy")).not.toBeNull();
  },
};
