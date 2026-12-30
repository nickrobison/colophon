/** @packageDocumentation Legacy unrouted demo document studio page matching the Figma document specimen. */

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
        className="flex-none"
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
            <div className="flex min-w-0 flex-col gap-cph-1 border-l border-cph-line pl-cph-4 max-[900px]:hidden">
              <strong className="truncate font-cph-serif text-[0.92rem] font-medium text-cph-ink">
                The Shape of Knowledge.pdf
              </strong>
              <span className="truncate font-cph-mono text-[0.54rem] tracking-[0.04em] text-cph-ink-soft uppercase">
                Research corpus / Essays / Draft 07
              </span>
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
        className="h-auto min-h-0 flex-auto"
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
        <div className="flex size-full min-h-0 min-w-0 flex-col">
          <CphPdfStage className="min-h-0 flex-1" layoutMode="single" />
          <div className="flex flex-none items-center justify-center border-t border-cph-line bg-cph-paper px-cph-3 py-cph-2">
            <CphPdfPageNav />
          </div>
        </div>
      </CphPdfWorkspace>
    </>
  );
}

export function DocumentPage(): ReactElement {
  return (
    <div className="h-screen min-h-0 w-full bg-cph-paper">
      <CphPdfViewer source={SAMPLE_PDF} className="h-full">
        <DocumentStudio />
      </CphPdfViewer>
    </div>
  );
}
