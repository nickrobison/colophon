import type { Meta, StoryObj } from "@storybook/react";

import { CphTopicList } from "../src/components/TopicList/CphTopicList";

const meta: Meta<typeof CphTopicList> = {
  title: "Colophon/TopicList",
  component: CphTopicList,
  args: {
    ariaLabel: "Dominant fields",
    items: [
      { id: "method", name: "Scientific method", value: 92, count: "842 sources" },
      { id: "philosophy", name: "Natural philosophy", value: 75, count: "615 sources" },
      { id: "epistemology", name: "Epistemology", value: 64, count: "491 sources" },
      { id: "economy", name: "Political economy", value: 48, count: "328 sources" },
    ],
  },
  decorators: [
    (Story) => (
      <div style={{ padding: "2rem", maxWidth: "30rem" }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;
type S = StoryObj<typeof CphTopicList>;

export const Default: S = {};
