import type { Meta, StoryObj } from "@storybook/react";

import { CphInquiryRegister } from "../src/components/Table/CphInquiryRegister";
const meta: Meta<typeof CphInquiryRegister> = {
  title: "Colophon/InquiryRegister",
  component: CphInquiryRegister,
};
export default meta;
export const Default: StoryObj<typeof CphInquiryRegister> = {
  args: {
    rows: [
      {
        id: "KPL-041",
        inquiry: "Civic order",
        owner: "Ada Mercer",
        sources: 128,
        stageLabel: "Synthesis",
        stages: ["done", "done", "done", "progress", "todo"],
        updated: "12 min ago",
        note: "Comparison ready.",
        concepts: ["Empiricism", "Civic order"],
      },
      {
        id: "KPL-038",
        inquiry: "Rousseau's natural citizen",
        owner: "Jon Bell",
        sources: 84,
        stageLabel: "Analysis",
        stages: ["done", "done", "progress", "todo", "todo"],
        updated: "Yesterday",
        note: "Seven annotations remain contested.",
        concepts: ["Rousseau", "Sovereignty"],
      },
    ],
  },
};
