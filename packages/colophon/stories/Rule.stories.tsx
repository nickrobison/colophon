import type { Meta, StoryObj } from "@storybook/react";

import { CphPanel } from "../src/components/Panel/Panel";
import { CphRule } from "../src/components/Rule/CphRule";

const meta: Meta<typeof CphRule> = {
  title: "Colophon/Rule",
  component: CphRule,
  args: {
    "aria-label": "Section divider",
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "40rem", padding: "1rem" }}>
        <CphPanel heading={<h2>Section heading</h2>}>
          <p>Body content above the rule.</p>
          <Story />
          <p>Body content below the rule.</p>
        </CphPanel>
      </div>
    ),
  ],
};
export default meta;
type S = StoryObj<typeof CphRule>;
export const Default: S = {};
export const Strong: S = {
  args: { strong: true },
};
export const Inset: S = {
  args: { inset: true },
};
export const StrongInset: S = {
  args: { strong: true, inset: true },
};
