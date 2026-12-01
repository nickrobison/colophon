import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";

import { CphDensitySelection } from "../src/components/DensitySelection/CphDensitySelection";
import { useCphDensity, type CphDensity } from "../src/theme/cphContext";
import { CphProvider } from "../src/theme/CphProvider";

function ControlledDensitySelection() {
  const [density, setDensity] = useState<CphDensity>("comfortable");
  return <CphDensitySelection density={density} onDensityChange={setDensity} />;
}

function ContextDensitySelection() {
  const { density, setDensity } = useCphDensity();
  return (
    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
      <CphDensitySelection />
      <span>Current density: {density}</span>
      <button
        type="button"
        onClick={() => setDensity(density === "comfortable" ? "dense" : "comfortable")}
      >
        Toggle density
      </button>
    </div>
  );
}

const meta: Meta<typeof CphDensitySelection> = {
  title: "Colophon/DensitySelection",
  component: CphDensitySelection,
  decorators: [
    (Story) => (
      <CphProvider>
        <Story />
      </CphProvider>
    ),
  ],
};
export default meta;
type S = StoryObj<typeof CphDensitySelection>;

export const Default: S = { render: () => <CphDensitySelection /> };

export const Controlled: S = { render: () => <ControlledDensitySelection /> };

export const CustomLabel: S = {
  render: () => <CphDensitySelection label="Display density" />,
};

export const FromContext: S = { render: () => <ContextDensitySelection /> };
