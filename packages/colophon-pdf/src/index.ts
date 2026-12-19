// @nickrobison/colophon-pdf — public surface.

export { CphPdfViewer, type CphPdfViewerProps } from "./components/CphPdfViewer/CphPdfViewer";
export {
  CphPdfWorkspace,
  type CphPdfWorkspaceProps,
} from "./components/CphPdfWorkspace/CphPdfWorkspace";
export { CphPdfPageNav, type CphPdfPageNavProps } from "./components/CphPdfPageNav/CphPdfPageNav";
export { CphPdfSearch, type CphPdfSearchProps } from "./components/CphPdfSearch/CphPdfSearch";
export { CphPdfStage, type CphPdfStageProps } from "./components/CphPdfStage/CphPdfStage";
export {
  CphPdfToolGroup,
  type CphPdfToolGroupProps,
} from "./components/CphPdfToolGroup/CphPdfToolGroup";
export { CphPdfZoom, type CphPdfZoomProps } from "./components/CphPdfZoom/CphPdfZoom";
export {
  CphPdfZoomSlider,
  type CphPdfZoomSliderProps,
} from "./components/CphPdfZoomSlider/CphPdfZoomSlider";
export {
  CphPdfRotate,
  type CphPdfRotateProps,
  type CphPdfRotation,
} from "./components/CphPdfRotate/CphPdfRotate";
export {
  CphPdfFullscreen,
  type CphPdfFullscreenProps,
} from "./components/CphPdfFullscreen/CphPdfFullscreen";
export { CphPdfOutline, type CphPdfOutlineProps } from "./components/CphPdfOutline/CphPdfOutline";
export {
  CphPdfThumbnails,
  type CphPdfThumbnailsProps,
} from "./components/CphPdfThumbnails/CphPdfThumbnails";
export { CPH_PDF_THUMBNAIL_TOKEN, createCphPdfThumbnailStagePlugin } from "./pdf/thumbnailStage";
export { CphPdfDensity, type CphPdfDensityProps } from "./components/CphPdfDensity/CphPdfDensity";
export {
  CphPdfThemeToggle,
  type CphPdfThemeToggleProps,
} from "./components/CphPdfThemeToggle/CphPdfThemeToggle";
export {
  CphPdfContext,
  usePdfViewer,
  type CphPdfViewerContextValue,
  type CphPdfViewerStatus,
} from "./pdf/context";
export { createCphPdfEngine, type CphPdfEngineConfig } from "./pdf/engine";
export {
  CphPdfPageStateContext,
  usePdfPageState,
  type CphPdfPageState,
} from "./pdf/pageStateContext";
export { CphPdfPageStateProvider, type CphPdfPageStateProviderProps } from "./pdf/pageState";
export {
  CphPdfViewerPrefsContext,
  useCphPdfViewerPrefs,
  useCphPdfZoom,
  type CphPdfDensityPreset,
  type CphPdfTheme,
  type CphPdfTool,
  type CphPdfViewerPrefs,
  type CphPdfZoomController,
} from "./pdf/viewerPrefsContext";
// Registers the pdf config domain via module augmentation.
export * from "./config/domains";

export { CphPdfViewerPrefsProvider, type CphPdfViewerPrefsProviderProps } from "./pdf/viewerPrefs";
export { toCphPdfOpenSource, type CphPdfDocumentSource } from "./pdf/source";
export { CphPdfAnnotationsProvider, type CphPdfAnnotationsProviderProps } from "./pdf/annotations";
export { InMemoryAdapter } from "./pdf/inMemoryAdapter";
export { CphPdfAnnotationsContext, useCphPdfAnnotations } from "./pdf/annotationsContext";
export type {
  CphPdfAnnotation,
  CphPdfAnnotationAdapter,
  CphPdfAnnotationAutoSave,
  CphPdfAnnotationRect,
  CphPdfAnnotationStatus,
  CphPdfAnnotations,
} from "./pdf/annotationsContext";
export {
  CphPdfSaveState,
  type CphPdfSaveStateProps,
} from "./components/CphPdfSaveState/CphPdfSaveState";
export {
  CphPdfComments,
  type CphPdfCommentsProps,
} from "./components/CphPdfComments/CphPdfComments";

// EmbedPDF headless hooks, re-exported so consumers never import the engine
// package directly. These must be used inside <CphPdfViewer>.
export {
  useAnnotation,
  useAnnotationState,
  useCommentThreads,
  useComments,
  useDocument,
  useDocuments,
  useDocumentsState,
  useInteraction,
  useOutline,
  useOutlineState,
  usePageList,
  useRender,
  useSearch,
  useSearchHits,
  useSearchState,
  useSelection,
  useStage,
  useStageState,
} from "@embedpdf/react";

export type {
  AnyPlugin,
  DocumentInfo,
  DocumentsCapability,
  Engine,
  EngineFactory,
  OpenSource,
  PageContextValue,
} from "@embedpdf/react";
