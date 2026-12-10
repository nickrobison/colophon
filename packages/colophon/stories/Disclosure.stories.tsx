import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";

import { CphAccordion } from "../src/components/Disclosure/CphAccordion";
import { CphDisclosure } from "../src/components/Disclosure/CphDisclosure";

const meta: Meta<typeof CphDisclosure> = {
  title: "Colophon/Disclosure",
  component: CphDisclosure,
  args: {
    title: "Processing history",
    children: <div>Stage list content.</div>,
  },
};
export default meta;
type S = StoryObj<typeof CphDisclosure>;

function ControlledDisclosure() {
  const [expanded, setExpanded] = useState(true);
  return (
    <CphDisclosure title="Controlled section" isExpanded={expanded} onExpandedChange={setExpanded}>
      <div>Controlled content.</div>
    </CphDisclosure>
  );
}

export const Default: S = {};

export const Collapsed: S = { args: { defaultExpanded: false } };

export const Controlled: S = { render: () => <ControlledDisclosure /> };

export const WithMeta: S = {
  args: {
    meta: <span>3 stages</span>,
  },
};

export const Accordion: S = {
  render: () => (
    <CphAccordion defaultExpandedKeys={["stage-1"]}>
      <CphDisclosure id="stage-1" title="Stage 1">
        <div>First stage content.</div>
      </CphDisclosure>
      <CphDisclosure id="stage-2" title="Stage 2">
        <div>Second stage content.</div>
      </CphDisclosure>
    </CphAccordion>
  ),
};
