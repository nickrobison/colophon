import type { Meta, StoryObj } from "@storybook/react";

import { CphNotificationCenter, notify } from "../src";

const meta: Meta<typeof CphNotificationCenter> = {
  title: "Colophon Notifications/CphNotificationCenter",
  component: CphNotificationCenter,
};
export default meta;

export const Default: StoryObj<typeof CphNotificationCenter> = {
  render: () => (
    <>
      <CphNotificationCenter />
      <button onClick={() => notify.success("Inquiry published")}>Add success</button>
      <button onClick={() => notify.error("Archive sync interrupted")}>Add error</button>
    </>
  ),
};
