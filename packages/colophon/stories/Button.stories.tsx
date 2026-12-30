import type { Meta, StoryObj } from "@storybook/react";

import { CphButton } from "../src/components/Button/CphButton";
import { CphProvider } from "../src/theme/CphProvider";
const meta: Meta<typeof CphButton> = {
  title: "Colophon/Button",
  component: CphButton,
  args: { children: "New inquiry" },
};
export default meta;
type S = StoryObj<typeof CphButton>;
export const Primary: S = { args: { variant: "primary" } };
export const PrimaryDark: S = {
  render: (args) => (
    <CphProvider defaultTheme="dark">
      <CphButton {...args} />
    </CphProvider>
  ),
  args: { variant: "primary" },
};
export const Secondary: S = { args: { variant: "secondary" } };
export const Text: S = { args: { variant: "text" } };
export const Icon: S = { args: { variant: "icon", "aria-label": "Open graph explorer" } };
export const Destructive: S = { args: { variant: "destructive" } };
export const Row: S = { args: { variant: "row" } };
export const DestructiveDark: S = {
  render: (args) => (
    <CphProvider defaultTheme="dark">
      <CphButton {...args} />
    </CphProvider>
  ),
  args: { variant: "destructive" },
};
export const RowDark: S = {
  render: (args) => (
    <CphProvider defaultTheme="dark">
      <CphButton {...args} />
    </CphProvider>
  ),
  args: { variant: "row" },
};
export const DestructiveDisabled: S = {
  args: { variant: "destructive", isDisabled: true, children: "Delete inquiry" },
};
export const DestructiveLoading: S = {
  args: {
    variant: "destructive",
    isLoading: true,
    loadingText: "Deleting...",
    children: "Delete inquiry",
  },
};
export const Disabled: S = { args: { variant: "primary", isDisabled: true } };
export const Loading: S = {
  args: { variant: "primary", isLoading: true, loadingText: "Saving..." },
};
export const Dense: S = {
  render: (args) => (
    <CphProvider defaultDensity="dense">
      <CphButton {...args} />
    </CphProvider>
  ),
  args: { variant: "destructive", children: "Delete inquiry" },
};
export const Compact: S = {
  render: (args) => (
    <CphProvider defaultDensity="compact">
      <CphButton {...args} />
    </CphProvider>
  ),
  args: { variant: "destructive", children: "Delete inquiry" },
};
