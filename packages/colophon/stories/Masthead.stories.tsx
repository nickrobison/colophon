import type { Meta, StoryObj } from "@storybook/react";

import { CphButton } from "../src/components/Button/CphButton";
import { CphMasthead } from "../src/components/Masthead/CphMasthead";

const meta: Meta<typeof CphMasthead> = {
  title: "Colophon/Masthead",
  component: CphMasthead,
  args: {
    brand: {
      mark: "K",
      name: "Kepler",
      subtitle: "Knowledge Systems",
      href: "#dashboard",
    },
    navItems: [
      { id: "dashboard", label: "Dashboard" },
      { id: "forms", label: "Forms" },
      { id: "tables", label: "Data tables" },
    ],
    selectedId: "forms",
    navLabel: "Design system sections",
  },
};
export default meta;
type S = StoryObj<typeof CphMasthead>;

export const Default: S = {};
export const WithActions: S = {
  args: {
    actions: (
      <>
        <CphButton variant="secondary">Form system</CphButton>
        <CphButton variant="secondary">Data tables</CphButton>
      </>
    ),
  },
};
