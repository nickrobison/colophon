import type { Meta, StoryObj } from "@storybook/react";

import { NotificationsPage } from "../pages/NotificationsPage";
const meta: Meta<typeof NotificationsPage> = {
  title: "Demo/NotificationsPage",
  component: NotificationsPage,
  tags: ["autodocs"],
};
export default meta;
type Story = StoryObj<typeof NotificationsPage>;
export const Default: Story = {};
