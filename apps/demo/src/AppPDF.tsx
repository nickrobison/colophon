import { createConfiguredComponent } from "@nickrobison/colophon-config";
import { CphPdfViewer } from "@nickrobison/colophon-pdf";

import config from "../colophon.config.json";

// Build-locked pdf zoom bounds. `minZoom`/`maxZoom` are removed from
// AppPDF's consumer-facing props.
const AppPDF = createConfiguredComponent(CphPdfViewer, {
  minZoom: config.pdf.minZoom,
  maxZoom: config.pdf.maxZoom,
});

export { AppPDF };
