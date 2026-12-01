import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";

import {
  CphToggleButtonGroup,
  type CphToggleButtonOption,
} from "../src/components/ToggleButtonGroup/CphToggleButtonGroup";

const OPTIONS: readonly CphToggleButtonOption<string>[] = [
  { value: "comfortable", label: "R" },
  { value: "compact", label: "C" },
  { value: "dense", label: "D" },
];

function ControlledGroup() {
  const [value, setValue] = useState("comfortable");
  return (
    <CphToggleButtonGroup<string>
      label="Density"
      options={OPTIONS}
      value={value}
      onChange={setValue}
    />
  );
}

const meta: Meta<typeof CphToggleButtonGroup<string>> = {
  title: "Colophon/ToggleButtonGroup",
  component: CphToggleButtonGroup<string>,
};
export default meta;
type S = StoryObj<typeof CphToggleButtonGroup<string>>;

export const Default: S = {
  render: () => (
    <CphToggleButtonGroup<string> label="Density" options={OPTIONS} defaultValue="comfortable" />
  ),
};

export const Controlled: S = { render: () => <ControlledGroup /> };

export const Vertical: S = {
  render: () => (
    <CphToggleButtonGroup<string>
      label="Density"
      options={OPTIONS}
      defaultValue="compact"
      orientation="vertical"
    />
  ),
};
