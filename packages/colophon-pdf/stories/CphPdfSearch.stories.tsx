import type { Meta, StoryObj } from "@storybook/react";

import fixtureUrl from "../fixtures/basic.pdf?url";
import { CphPdfSearch, CphPdfStage, CphPdfViewer } from "../src";

/** The search field composed over a real viewer + stage (with the search
 * highlight layer). No `play` — the planned e2e specs target stories without
 * `play`. */
function DocumentSearch() {
  return (
    <CphPdfViewer source={fixtureUrl}>
      <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
        <div
          style={{
            padding: "0.5rem 1rem",
            borderBottom: "1px solid var(--cph-line)",
          }}
        >
          <CphPdfSearch />
        </div>
        <CphPdfStage layoutMode="single" style={{ flex: 1, minHeight: 0 }} />
      </div>
    </CphPdfViewer>
  );
}

const meta: Meta<typeof DocumentSearch> = {
  title: "Colophon PDF/CphPdfSearch",
  component: CphPdfSearch,
  parameters: { layout: "fullscreen" },
};
export default meta;
type S = StoryObj<typeof DocumentSearch>;
export const Ready: S = {
  render: () => <DocumentSearch />,
};
