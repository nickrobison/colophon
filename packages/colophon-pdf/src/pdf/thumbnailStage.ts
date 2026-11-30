import { createCapabilityToken, stagePlugin, type StageCapability } from "@embedpdf/react";

/**
 * Capability token for the side-panel thumbnail stage lens. Module-scoped so
 * every `<Stage token={CPH_PDF_THUMBNAIL_TOKEN}>` in the package resolves to the
 * same lens.
 */
export const CPH_PDF_THUMBNAIL_TOKEN = createCapabilityToken<StageCapability>("cph-pdf-thumbnails");

/**
 * Registers the thumbnail-panel stage: a second, independent `Stage` lens over
 * the same document (the main view stays the source of truth for page state).
 * `interaction: false` stops drags selecting text or drawing; `zoomGestures`
 * off keeps the rail at a fixed magnification.
 */
export function createCphPdfThumbnailStagePlugin() {
  return stagePlugin({
    id: "cph-pdf-thumbnails",
    token: CPH_PDF_THUMBNAIL_TOKEN,
    layout: "grid",
    columns: 1,
    interaction: false,
    zoomGestures: false,
    zoom: { pageWidth: 110 },
  });
}
