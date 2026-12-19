import type { Meta, StoryObj } from "@storybook/react";

import { CphBadge } from "../src/components/Badge/Badge";
import { CphPanel } from "../src/components/Panel/Panel";
const meta: Meta<typeof CphPanel> = {
  title: "Colophon/Panel",
  component: CphPanel,
  args: {
    heading: (
      <div>
        <span className="cph-eyebrow">Corpus composition</span>
        <h2>Dominant fields</h2>
      </div>
    ),
    children: <p>Panel body content.</p>,
    footer: <span>4 of 18</span>,
  },
};
export default meta;
type S = StoryObj<typeof CphPanel>;
export const Default: S = {};
export const WithBadge: S = {
  args: {
    heading: <h2>Dominant fields</h2>,
    actions: <CphBadge>4 of 18</CphBadge>,
  },
};
export const WithDescriptionAndActions: S = {
  args: {
    heading: <h2>Inquiry register</h2>,
    description: "A working ledger of research moving from collection to publication.",
    actions: <CphBadge>4 of 17</CphBadge>,
  },
};
