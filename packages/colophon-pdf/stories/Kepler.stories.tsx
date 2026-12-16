import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";

import fixtureUrl from "../fixtures/basic.pdf?url";
import {
  CphPdfComments,
  CphPdfDensity,
  CphPdfFullscreen,
  CphPdfOutline,
  CphPdfPageNav,
  CphPdfRotate,
  CphPdfSaveState,
  CphPdfSearch,
  CphPdfStage,
  CphPdfThumbnails,
  CphPdfThemeToggle,
  CphPdfToolGroup,
  CphPdfViewer,
  CphPdfZoom,
  type CphPdfTool,
} from "../src";

/**
 * The Kepler "document studio" reference composition: masthead (title, save
 * state, theme), toolbar (tools, search, zoom, density), outline + thumbnails
 * rails, stage, comments panel — all inside one real viewer. Not exported from
 * the package; this is the consumer-side composition the package ships.
 *
 * No `play` — the planned e2e specs target stories without a `play` function.
 */
function DocumentStudio() {
  const [tool, setTool] = useState<CphPdfTool | null>("read");
  return (
    <CphPdfViewer source={fixtureUrl}>
      <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
        <header
          style={{
            display: "flex",
            alignItems: "center",
            gap: "var(--cph-space-3, 1rem)",
            padding: "var(--cph-space-2, 0.5rem) var(--cph-space-3, 1rem)",
            borderBottom: "1px solid var(--cph-line)",
          }}
        >
          <h1 style={{ fontSize: "var(--cph-pdf-type, 1rem)", margin: 0 }}>Kepler</h1>
          <CphPdfPageNav />
          <CphPdfSaveState />
          <CphPdfThemeToggle />
        </header>
        <div style={{ flex: 1, display: "flex", minHeight: 0 }}>
          <div style={{ display: "flex", flexDirection: "column", flex: "0 0 auto", minHeight: 0 }}>
            <div style={{ flex: "1 1 0", minHeight: 0, display: "flex" }}>
              <CphPdfThumbnails />
            </div>
            <div style={{ flex: "1 1 0", minHeight: 0, display: "flex" }}>
              <CphPdfOutline />
            </div>
          </div>
          <main
            style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", minHeight: 0 }}
          >
            <div className="cph-pdf-toolbar" role="toolbar" aria-label="Document tools">
              <CphPdfToolGroup tool={tool} onToolChange={setTool} />
              <CphPdfSearch />
              <CphPdfZoom />
              <CphPdfDensity />
              <CphPdfRotate />
              <CphPdfFullscreen />
            </div>
            <CphPdfStage layoutMode="single" style={{ flex: 1, minHeight: 0 }} />
          </main>
          <CphPdfComments />
        </div>
      </div>
    </CphPdfViewer>
  );
}

const meta: Meta<typeof DocumentStudio> = {
  title: "Colophon PDF/Kepler",
  component: DocumentStudio,
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof DocumentStudio>;

/** The full Kepler document-studio composition over the fixture. */
export const Kepler: Story = {};
