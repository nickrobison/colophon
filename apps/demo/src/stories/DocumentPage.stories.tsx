import type { Meta, StoryObj } from "@storybook/react";

import { DocumentPage } from "../pages/DocumentPage";

const meta: Meta<typeof DocumentPage> = {
  title: "Demo/DocumentPage",
  component: DocumentPage,
  tags: ["autodocs"],
};
export default meta;
type Story = StoryObj<typeof DocumentPage>;
export const Default: Story = {};
