import type { Meta, StoryObj } from "@storybook/react";

import fixtureUrl from "../fixtures/basic.pdf?url";
import { CphPdfOutline, CphPdfStage, CphPdfViewer } from "../src";

/**
 * Full viewer composition: outline sidebar over a sized stage. No `play`
 * function — the planned e2e specs target stories that have none.
 */
function DocumentStudio() {
  return (
    <CphPdfViewer source={fixtureUrl}>
      <div style={{ height: "100vh", display: "flex" }}>
        <CphPdfOutline />
        <main style={{ flex: 1, minWidth: 0 }}>
          <CphPdfStage style={{ height: "100%" }} />
        </main>
      </div>
    </CphPdfViewer>
  );
}

const meta: Meta<typeof DocumentStudio> = {
  title: "Colophon PDF/CphPdfOutline",
  component: DocumentStudio,
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof DocumentStudio>;

/** Document outline over the page stage; jumps via EmbedPDF outline activation. */
export const Outline: Story = {};

/** Outline panel collapsed; expand via the toggle. */
export const OutlineCollapsed: Story = {
  render: () => (
    <CphPdfViewer source={fixtureUrl}>
      <div style={{ height: "100vh", display: "flex" }}>
        <CphPdfOutline collapsed />
        <main style={{ flex: 1, minWidth: 0 }}>
          <CphPdfStage style={{ height: "100%" }} />
        </main>
      </div>
    </CphPdfViewer>
  ),
};
