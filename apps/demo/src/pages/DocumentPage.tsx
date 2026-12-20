/** @packageDocumentation Demo document studio page matching the Figma document specimen. */

import { CphButton, CphMasthead } from "@nickrobison/colophon";
import {
  CphPdfComments,
  CphPdfDensity,
  CphPdfOutline,
  CphPdfPageNav,
  CphPdfSaveState,
  CphPdfSearch,
  CphPdfStage,
  CphPdfThemeToggle,
  CphPdfThumbnails,
  CphPdfToolGroup,
  CphPdfViewer,
  CphPdfWorkspace,
  CphPdfZoom,
  useCphPdfAnnotations,
} from "@nickrobison/colophon-pdf";
import type { ReactElement } from "react";

import { navItems, navigateToNavItem } from "../data";

const SAMPLE_PDF = "/the-shape-of-knowledge.pdf";

function DocumentStudio(): ReactElement {
  const { dirty, save } = useCphPdfAnnotations();

  return (
    <>
      <CphMasthead
        className="demo-document-masthead"
        brand={{
          mark: "K",
          name: "Kepler",
          subtitle: "Document studio",
          onPress: () => navigateToNavItem("dashboard"),
        }}
        navItems={navItems}
        selectedId="document"
        onSelect={navigateToNavItem}
        actions={
          <>
            <div className="demo-document-title">
              <strong>The Shape of Knowledge.pdf</strong>
              <span>Research corpus / Essays / Draft 07</span>
            </div>
            <CphPdfSaveState />
            <CphButton variant="primary" isDisabled={!dirty} onPress={() => void save()}>
              Save document
            </CphButton>
            <CphPdfThemeToggle />
          </>
        }
      />
      <CphPdfWorkspace
        className="demo-document-workspace"
        thumbnails={<CphPdfThumbnails />}
        outline={<CphPdfOutline />}
        comments={<CphPdfComments />}
        toolbar={
          <>
            <CphPdfToolGroup />
            <CphPdfSearch label="Search document" placeholder="Search this document" />
            <CphPdfZoom />
            <CphPdfDensity />
          </>
        }
      >
        <div className="demo-document-stage-stack">
          <CphPdfStage className="demo-document-stage" layoutMode="single" />
          <div className="demo-document-pagination">
            <CphPdfPageNav />
          </div>
        </div>
      </CphPdfWorkspace>
    </>
  );
}

export function DocumentPage(): ReactElement {
  return (
    <div className="demo-document-page">
      <CphPdfViewer source={SAMPLE_PDF} className="demo-document-viewer">
        <DocumentStudio />
      </CphPdfViewer>
    </div>
  );
}
