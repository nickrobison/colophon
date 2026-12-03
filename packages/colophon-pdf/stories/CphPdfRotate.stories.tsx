import type { Meta, StoryObj } from "@storybook/react";

import fixtureUrl from "../fixtures/basic.pdf?url";
import { CphPdfRotate, CphPdfStage, CphPdfViewer } from "../src";

/** The rotate controls composed over a real viewer + stage. No `play` — the
 * planned e2e specs target stories without a `play` function. */
function DocumentRotate() {
  return (
    <CphPdfViewer source={fixtureUrl}>
      <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
        <div style={{ padding: "0.5rem 1rem" }}>
          <CphPdfRotate />
        </div>
        <CphPdfStage layoutMode="single" style={{ flex: 1, minHeight: 0 }} />
      </div>
    </CphPdfViewer>
  );
}

const meta: Meta<typeof DocumentRotate> = {
  title: "Colophon PDF/CphPdfRotate",
  component: CphPdfRotate,
  parameters: { layout: "fullscreen" },
};
export default meta;
type S = StoryObj<typeof DocumentRotate>;
export const Ready: S = {
  render: () => <DocumentRotate />,
};
