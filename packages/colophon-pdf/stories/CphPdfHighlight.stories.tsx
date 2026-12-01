import type { Meta, StoryObj } from "@storybook/react";

import fixtureUrl from "../fixtures/basic.pdf?url";
import { CphPdfSaveState, CphPdfStage, CphPdfToolGroup, CphPdfViewer } from "../src";

/**
 * Text-highlight authoring composed over a real viewer: tool group, annotation
 * layer, save state. No `play` — the planned e2e specs target stories without
 * a `play` function.
 */
function DocumentHighlight() {
  return (
    <CphPdfViewer source={fixtureUrl}>
      <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
        <div
          style={{
            padding: "0.5rem 1rem",
            borderBottom: "1px solid var(--cph-line)",
          }}
        >
          <CphPdfToolGroup />
        </div>
        <CphPdfStage layoutMode="single" style={{ flex: 1, minHeight: 0 }} />
        <CphPdfSaveState />
      </div>
    </CphPdfViewer>
  );
}

const meta: Meta<typeof DocumentHighlight> = {
  title: "Colophon PDF/CphPdfHighlight",
  component: DocumentHighlight,
  parameters: { layout: "fullscreen" },
};
export default meta;
type S = StoryObj<typeof DocumentHighlight>;

/** Read tool over the fixture; switch to Highlight to mark up text. */
export const Ready: S = {
  render: () => <DocumentHighlight />,
};
