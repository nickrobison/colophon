import type { Meta, StoryObj } from "@storybook/react";

import { CphEvidenceLedger } from "../src/components/EvidenceLedger/CphEvidenceLedger";

const meta: Meta<typeof CphEvidenceLedger> = {
  title: "Colophon/EvidenceLedger",
  component: CphEvidenceLedger,
  args: {
    ariaLabel: "Evidence ledger",
    items: [
      {
        id: "principia",
        year: "1687",
        title: "Principia Mathematica",
        meta: "Isaac Newton · Primary text",
        tag: "FOUNDATIONAL",
        tagTone: "orange",
      },
      {
        id: "encyclopedie",
        year: "1751",
        title: "Encyclopédie, Vol. I",
        meta: "Diderot & d'Alembert · Reference",
        tag: "CROSS-LINKED",
      },
      {
        id: "critique",
        year: "1781",
        title: "Critique of Pure Reason",
        meta: "Immanuel Kant · Primary text",
        tag: "REVIEWED",
      },
    ],
  },
  decorators: [
    (Story) => (
      <div style={{ padding: "2rem", maxWidth: "44rem" }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;
type S = StoryObj<typeof CphEvidenceLedger>;

export const Default: S = {};
export const Empty: S = {
  args: { items: [], emptyMessage: "Nothing connected yet." },
};
