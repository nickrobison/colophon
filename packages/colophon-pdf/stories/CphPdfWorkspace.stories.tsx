import type { Meta, StoryObj } from "@storybook/react";

import fixtureUrl from "../fixtures/basic.pdf?url";
import {
  CphPdfComments,
  CphPdfDensity,
  CphPdfOutline,
  CphPdfPageNav,
  CphPdfSaveState,
  CphPdfStage,
  CphPdfThemeToggle,
  CphPdfThumbnails,
  CphPdfToolGroup,
  CphPdfViewer,
  CphPdfWorkspace,
  CphPdfZoom,
} from "../src";

function WorkspaceStory() {
  return (
    <CphPdfViewer source={fixtureUrl}>
      <CphPdfWorkspace
        masthead={
          <>
            <strong>Kepler</strong>
            <CphPdfPageNav />
            <CphPdfSaveState />
            <CphPdfThemeToggle />
          </>
        }
        thumbnails={<CphPdfThumbnails />}
        outline={<CphPdfOutline />}
        comments={<CphPdfComments />}
        toolbar={
          <>
            <CphPdfToolGroup />
            <CphPdfZoom />
            <CphPdfDensity />
          </>
        }
      >
        <CphPdfStage layoutMode="single" />
      </CphPdfWorkspace>
    </CphPdfViewer>
  );
}

const meta: Meta<typeof WorkspaceStory> = {
  title: "Colophon PDF/CphPdfWorkspace",
  component: WorkspaceStory,
  parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj<typeof WorkspaceStory>;

export const Default: Story = {};
