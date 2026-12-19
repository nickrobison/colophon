import type { Meta, StoryObj } from "@storybook/react";

import { CphToaster, CphToastBody, notify } from "../src";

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

export const WithMeta: StoryObj<typeof CphToaster> = {
  render: () => (
    <>
      <CphToaster />
      <button
        onClick={() =>
          notify.info("Graph explorer", {
            description: "Opened the concept topology explorer for the highlighted cluster.",
            body: CphToastBody,
          })
        }
      >
        Meta toast
      </button>
      <button
        onClick={() => notify.warning("Manual toast", { duration: "manual", body: CphToastBody })}
      >
        Manual toast
      </button>
    </>
  ),
};
