import type { Meta, StoryObj } from "@storybook/react";

import { CphNotificationCenter, notify } from "../src";

const meta: Meta<typeof CphNotificationCenter> = {
  title: "Colophon Notifications/NotificationCenterE2e",
  component: CphNotificationCenter,
};
export default meta;

export const Default: StoryObj<typeof CphNotificationCenter> = {
  render: () => (
    <>
      <CphNotificationCenter />
      <button onClick={() => notify.success("E2E import complete")}>Add success</button>
    </>
  ),
};
