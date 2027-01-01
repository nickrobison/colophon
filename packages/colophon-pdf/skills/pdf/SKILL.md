---
name: pdf
description: Use CphPdfViewer for PDF documents; compose CphPdfStage, toolbar, outline, thumbnails, comments around it; persist annotations through the adapter.
sources:
  - ../../src/components/CphPdfViewer/CphPdfViewer.tsx
  - ../../src/components/CphPdfWorkspace/CphPdfWorkspace.tsx
  - ../../src/components/CphPdfStage/CphPdfStage.tsx
  - ../../src/pdf/annotations.tsx
  - ../../src/pdf/inMemoryAdapter.ts
  - ../../src/pdf-tokens.css
metadata:
  type: skill
  library: "@nickrobison/colophon-pdf"
  library_version: 0.1.0
---

# Colophon PDF

`CphPdfViewer` owns the EmbedPDF engine, the default plugin set, and document
state. Consumers compose panels around the stage.

## CphPdfWorkspace placement

`CphPdfWorkspace` is a generic three-pane studio layout that ships in
`colophon-pdf`. Using it requires the `colophon-pdf` dependency (and
therefore the PDF viewer). The layout has four labelled regions:

- Rail: `aside` landmark (role `complementary`), default accessible name
  `Document navigation`.
- Toolbar: `div` with `role="toolbar"`, default accessible name
  `Document toolbar`.
- Stage: `section` landmark (role `region`), default accessible name
  `Document stage`.
- Comments: `aside` landmark (role `complementary`), default accessible
  name `Comments`.

## Correct pattern

```tsx
import { CphPdfViewer, CphPdfStage } from "@nickrobison/colophon-pdf";

<CphPdfViewer source={pdfUrl}>
  <CphPdfStage layoutMode="single" style={{ height: "100vh" }} />
</CphPdfViewer>;
```

The viewer mounts the annotation provider and save state itself; swap the
persistence backend with the viewer's `annotationAdapter` prop.

## Search

`CphPdfSearch` delegates query debouncing to core `CphSearch`. Pass a Luxon
`Duration` via `debounce` to tune it; default 150ms, zero disables. Match-option
changes rerun through the same debounce, and emptying the query clears the
engine immediately.

```tsx
import { CphPdfSearch } from "@nickrobison/colophon-pdf";
import { Duration } from "luxon";

<CphPdfSearch debounce={Duration.fromMillis(150)} />;
```

## Annotation persistence

`CphPdfAnnotationsProvider` (mounted by the viewer) loads via the adapter on open
and saves on mutation. Consumers own the backend:

```tsx
import { CphPdfViewer, CphPdfStage, InMemoryAdapter } from "@nickrobison/colophon-pdf";

<CphPdfViewer source={pdfUrl} annotationAdapter={new InMemoryAdapter()}>
  <CphPdfStage style={{ height: "100vh" }} />
</CphPdfViewer>;
```

Controlled state: pass `annotations` + `onAnnotationsChange` instead.

## Controlled zoom

Zoom is a factor (`1` = 100%). To own it, pass `zoom` + `onZoomChange` to the
viewer; while `zoom` is set the prop is the truth and the stage follows it.
`useCphPdfZoom()` (inside the viewer) returns `{ zoom, setZoom, zoomIn,
zoomOut, canZoomIn, canZoomOut, minZoom, maxZoom }` for a custom toolbar.
`CphPdfZoom` (buttons) and `CphPdfZoomSlider` (slider with a level bubble) both
drive the same prefs, so a viewer can mix them.

## Anti-patterns

- Do NOT import `@embedpdf/*` types from consumer code; use `CphPdfAnnotation` /
  `CphPdfAnnotations` from `@nickrobison/colophon-pdf`.
- Do NOT render `CphPdfSaveState` or panels outside a `CphPdfViewer`.

## Must not do

- No direct engine access from UI code; use the re-exported headless hooks
  (`useCphPdfAnnotations`, `usePdfPageState`, `useCphPdfViewerPrefs`) inside the
  viewer subtree.
