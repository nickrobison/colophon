import type { Meta, StoryObj } from "@storybook/react";

import { CphToaster, notify } from "../src";

const meta: Meta<typeof CphToaster> = {
  title: "Colophon Notifications/CphToaster",
  component: CphToaster,
};
export default meta;

export const Default: StoryObj<typeof CphToaster> = {
  render: () => (
    <>
      <CphToaster />
      <button onClick={() => notify.success("Job submitted")}>Success</button>
      <button onClick={() => notify.error("Upload failed")}>Error</button>
      <button onClick={() => notify.info("Index update available")}>Info</button>
      <button onClick={() => notify.warning("Review window closing")}>Warning</button>
    </>
  ),
};
