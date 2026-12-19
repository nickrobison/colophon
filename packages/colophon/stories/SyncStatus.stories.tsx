import type { Meta, StoryObj } from "@storybook/react";

import { CphSyncStatus } from "../src/components/SyncStatus/CphSyncStatus";

const meta: Meta<typeof CphSyncStatus> = {
  title: "Colophon/SyncStatus",
  component: CphSyncStatus,
  args: {
    children: "Index synced 4m ago",
  },
  decorators: [
    (Story) => (
      <div style={{ padding: "2rem" }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;
type S = StoryObj<typeof CphSyncStatus>;

export const Default: S = {};
export const Positive: S = { args: { tone: "positive" } };
export const Warning: S = { args: { tone: "warning", children: "Sync paused" } };
export const ErrorState: S = { args: { tone: "error", children: "Sync interrupted" } };
export const Static: S = { args: { live: "off" } };
