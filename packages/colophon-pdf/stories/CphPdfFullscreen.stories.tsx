import type { Meta, StoryObj } from "@storybook/react";

import fixtureUrl from "../fixtures/basic.pdf?url";
import { CphPdfFullscreen, CphPdfStage, CphPdfViewer } from "../src";

/** The fullscreen toggle composed over a real viewer + stage. No `play` —
 * the planned e2e specs target stories without a `play` function. */
function DocumentFullscreen() {
  return (
    <CphPdfViewer source={fixtureUrl}>
      <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
        <div style={{ padding: "0.5rem 1rem" }}>
          <CphPdfFullscreen />
        </div>
        <CphPdfStage layoutMode="single" style={{ flex: 1, minHeight: 0 }} />
      </div>
    </CphPdfViewer>
  );
}

const meta: Meta<typeof DocumentFullscreen> = {
  title: "Colophon PDF/CphPdfFullscreen",
  component: CphPdfFullscreen,
  parameters: { layout: "fullscreen" },
};
export default meta;
type S = StoryObj<typeof DocumentFullscreen>;
export const Ready: S = {
  render: () => <DocumentFullscreen />,
};
