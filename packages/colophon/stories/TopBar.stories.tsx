import type { Meta, StoryObj } from "@storybook/react";

import { CphButton } from "../src/components/Button/CphButton";
import { CphDensityToggle, CphThemeToggle } from "../src/components/DensityToggle/DensityToggle";
import { CphTopBar } from "../src/components/Nav/TopBar";
import { CphSearch } from "../src/components/Search/CphSearch";
const meta: Meta<typeof CphTopBar> = { title: "Colophon/Navigation/TopBar", component: CphTopBar };
export default meta;
type S = StoryObj<typeof CphTopBar>;
export const Default: S = {
  render: () => (
    <CphTopBar
      leading={<CphSearch />}
      actions={
        <>
          <CphDensityToggle />
          <CphThemeToggle />
          <CphButton variant="primary">New inquiry</CphButton>
        </>
      }
    />
  ),
};
export const OverflowActions: S = {
  render: () => (
    <CphTopBar
      leading={<CphSearch />}
      actions={
        <>
          <CphDensityToggle />
          <CphThemeToggle />
          <CphButton variant="secondary">Forms</CphButton>
          <CphButton variant="secondary">Tables</CphButton>
          <CphButton variant="secondary">Document</CphButton>
          <CphButton variant="primary">New inquiry</CphButton>
        </>
      }
    />
  ),
};

export const Bare: S = { render: () => <CphTopBar leading={<span>Title</span>} /> };
