import type { Meta, StoryObj } from "@storybook/react";

import { FormsPage } from "../pages/FormsPage";

const meta: Meta<typeof FormsPage> = {
  title: "Demo/FormsPage",
  component: FormsPage,
  tags: ["autodocs"],
};
export default meta;
type Story = StoryObj<typeof FormsPage>;
export const Default: Story = {};
