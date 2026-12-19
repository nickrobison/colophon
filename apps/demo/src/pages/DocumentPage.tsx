/** @packageDocumentation Demo document studio page matching the Figma document specimen. */

import { CphButton, CphProvider } from "@nickrobison/colophon";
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

const SAMPLE_PDF = "/the-shape-of-knowledge.pdf";

function DocumentStudio() {
  const { dirty, save } = useCphPdfAnnotations();

  return (
    <CphPdfWorkspace
      masthead={
        <>
          <CphButton
            variant="text"
            className="cph-document-brand"
            aria-label="Kepler, back to dashboard"
            onPress={() => {
              window.location.hash = "";
            }}
          >
            <span className="cph-document-brand__mark">K</span>
            <span className="cph-document-brand__copy">
              <strong>Kepler</strong>
              <small>Document studio</small>
            </span>
          </CphButton>
          <div className="cph-document-title">
            <strong>The Shape of Knowledge.pdf</strong>
            <span>Research corpus / Essays / Draft 07</span>
          </div>
          <div className="cph-document-actions">
            <CphPdfSaveState />
            <CphButton variant="primary" isDisabled={!dirty} onPress={() => void save()}>
              Save document
            </CphButton>
            <CphPdfThemeToggle />
          </div>
        </>
      }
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
      <div className="cph-document-stage-stack">
        <CphPdfStage layoutMode="single" />
        <div className="cph-document-pagination">
          <CphPdfPageNav />
        </div>
      </div>
    </CphPdfWorkspace>
  );
}

export function DocumentPage() {
  return (
    <CphProvider defaultDensity="compact">
      <div className="cph-document-page">
        <CphPdfViewer source={SAMPLE_PDF}>
          <DocumentStudio />
        </CphPdfViewer>
      </div>
    </CphProvider>
  );
}
