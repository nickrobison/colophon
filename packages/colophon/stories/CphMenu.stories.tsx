import type { Meta, StoryObj } from "@storybook/react";

import { CphMenu } from "../src/components/Menu/CphMenu";
import { useCphTheme } from "../src/theme/cphContext";

const meta: Meta<typeof CphMenu> = {
  title: "Colophon/CphMenu",
  component: CphMenu,
  args: {
    label: "Row actions",
    items: [
      { id: "edit", label: "Edit", icon: "book" },
      { id: "duplicate", label: "Duplicate", icon: "list" },
      { id: "archive", label: "Archive", icon: "archive" },
      { id: "delete", label: "Delete", icon: "spark", isDestructive: true },
      { id: "frozen", label: "Frozen", isDisabled: true },
    ],
    onAction: (id) => console.info(id),
  },
};
export default meta;

export const Default: StoryObj<typeof CphMenu> = {};

export const Kebab: StoryObj<typeof CphMenu> = {
  args: {
    label: "Kebab menu",
    triggerVariant: "icon",
    children: <span aria-hidden>⋯</span>,
  },
};

function ThemeToggle() {
  const { theme, setTheme } = useCphTheme();
  return (
    <button type="button" onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
      Toggle theme
    </button>
  );
}

export const Dark: StoryObj<typeof CphMenu> = {
  render: (args) => (
    <>
      <ThemeToggle />
      <CphMenu {...args} />
    </>
  ),
  args: {
    label: "Row actions",
    items: [
      { id: "edit", label: "Edit", icon: "book" },
      { id: "duplicate", label: "Duplicate", icon: "list" },
      { id: "archive", label: "Archive", icon: "archive" },
      { id: "delete", label: "Delete", icon: "spark", isDestructive: true },
      { id: "frozen", label: "Frozen", isDisabled: true },
    ],
  },
};
