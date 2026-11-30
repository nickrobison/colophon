import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";

import fixtureUrl from "../fixtures/basic.pdf?url";
import { CphPdfStage, CphPdfThumbnails, CphPdfViewer } from "../src";

/**
 * Full viewer composition: thumbnail sidebar over a sized stage. No `play`
 * function — the planned e2e specs target stories that have none.
 */
function DocumentStudio() {
  return (
    <CphPdfViewer source={fixtureUrl}>
      <div style={{ height: "100vh", display: "flex" }}>
        <CphPdfThumbnails />
        <main style={{ flex: 1, minWidth: 0 }}>
          <CphPdfStage style={{ height: "100%" }} />
        </main>
      </div>
    </CphPdfViewer>
  );
}

const meta: Meta<typeof DocumentStudio> = {
  title: "Colophon PDF/CphPdfThumbnails",
  component: DocumentStudio,
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof DocumentStudio>;

/** Thumbnail panel over the page stage; click a thumbnail to jump to its page. */
export const Thumbnails: Story = {};

function ThumbnailsCollapsedStory() {
  const [collapsed, setCollapsed] = useState(true);
  return (
    <CphPdfViewer source={fixtureUrl}>
      <div style={{ height: "100vh", display: "flex" }}>
        <CphPdfThumbnails collapsed={collapsed} onCollapsedChange={setCollapsed} />
        <main style={{ flex: 1, minWidth: 0 }}>
          <CphPdfStage style={{ height: "100%" }} />
        </main>
      </div>
    </CphPdfViewer>
  );
}

/** Thumbnail panel collapsed; expand via the toggle. */
export const ThumbnailsCollapsed: Story = {
  render: () => <ThumbnailsCollapsedStory />,
};
