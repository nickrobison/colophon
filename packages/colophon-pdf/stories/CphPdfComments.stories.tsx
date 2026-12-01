import type { Meta, StoryObj } from "@storybook/react";

import fixtureUrl from "../fixtures/basic.pdf?url";
import { CphPdfComments, CphPdfStage, CphPdfViewer } from "../src";

/**
 * Page-anchored comments composed over a real viewer: stage + thread panel.
 * No `play` — the planned e2e specs target stories without a `play` function.
 */
function DocumentComments() {
  return (
    <CphPdfViewer source={fixtureUrl}>
      <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
        <CphPdfStage layoutMode="single" style={{ flex: 1, minHeight: 0 }} />
        <CphPdfComments />
      </div>
    </CphPdfViewer>
  );
}

const meta: Meta<typeof DocumentComments> = {
  title: "Colophon PDF/CphPdfComments",
  component: DocumentComments,
  parameters: { layout: "fullscreen" },
};
export default meta;
type S = StoryObj<typeof DocumentComments>;

/** Comments panel over the fixture; threads persist through the annotation store. */
export const Ready: S = {
  render: () => <DocumentComments />,
};
