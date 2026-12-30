# @nickrobison/colophon-pdf

Colophon PDF — PDF document-studio components on EmbedPDF headless mode.

Status: in development (unreleased).

APIs may change before the first publish.

## Usage

Import the shipped styles before rendering the viewer:

```ts
import "@nickrobison/colophon/foundation.css";
import "@nickrobison/colophon/components.css";
import "@nickrobison/colophon-pdf/pdf-tokens.css";
import "@nickrobison/colophon-pdf/components.css";
```

`pdf-tokens.css` carries the PDF-scoped token families; `components.css` carries
the component styles. It declares the canonical cascade layer order, references
`@nickrobison/colophon/theme.css`, and scans only its own source via `@source`
so package-local utilities survive published builds regardless of CSS import
order.

## Quickstart

```tsx
import { CphPdfViewer, CphPdfStage } from "@nickrobison/colophon-pdf";

function DocumentPage() {
  return (
    <CphPdfViewer source="/documents/field-manual.pdf">
      <div style={{ height: "100vh" }}>
        <CphPdfStage layoutMode="single" style={{ height: "100%" }} />
      </div>
    </CphPdfViewer>
  );
}
```

`<CphPdfViewer>` mounts the document engine, the annotation provider, and the
save state. `<CphPdfStage>` renders the page canvas; panels (toolbar, outline,
thumbnails, comments) compose around it inside the viewer's children.

## Composing the studio

The canonical composition wires masthead, toolbar, outline + thumbnails, stage,
and comments:

```tsx
import {
  CphPdfComments,
  CphPdfOutline,
  CphPdfSaveState,
  CphPdfStage,
  CphPdfThumbnails,
  CphPdfThemeToggle,
  CphPdfToolGroup,
  CphPdfViewer,
  CphPdfZoom,
  CphPdfDensity,
} from "@nickrobison/colophon-pdf";

<CphPdfViewer source={source}>
  <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
    <header>
      <h1>Kepler</h1>
      <CphPdfSaveState />
      <CphPdfThemeToggle />
    </header>
    <div style={{ flex: 1, display: "flex", minHeight: 0 }}>
      <CphPdfThumbnails />
      <main style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <div className="cph-pdf-toolbar" role="toolbar" aria-label="Document tools">
          <CphPdfToolGroup />
          <CphPdfZoom />
          <CphPdfDensity />
        </div>
        <CphPdfStage layoutMode="single" style={{ flex: 1, minHeight: 0 }} />
      </main>
      <CphPdfComments />
    </div>
    <CphPdfOutline />
  </div>
</CphPdfViewer>;
```

The reference composition lives in Storybook at
`Colophon PDF/Kepler` (`@storybook` story `Kepler`).

## CphPdfWorkspace placement

`CphPdfWorkspace` is a generic three-pane studio layout: a masthead slot, a
rail (thumbnails and/or outline panels), a main column (toolbar above the
stage), and a comments panel. It is exported from
`@nickrobison/colophon-pdf`, not from `@nickrobison/colophon`, so using it
requires the `colophon-pdf` dependency — and therefore the PDF viewer (the
EmbedPDF engine) — even though the layout itself is viewer-agnostic. Moving
the layout to core is a possible follow-up.

Each region is labelled; the labels default as follows and can be overridden
with the `railLabel`, `toolbarLabel`, `stageLabel`, and `commentsLabel` props:

- Rail: `aside` landmark (role `complementary`), default accessible name
  `Document navigation`.
- Toolbar: `div` with `role="toolbar"`, default accessible name
  `Document toolbar`.
- Stage: `section` landmark (role `region`), default accessible name
  `Document stage`.
- Comments: `aside` landmark (role `complementary`), default accessible
  name `Comments`.

The rail renders when the `thumbnails` or `outline` slot is supplied, the
toolbar when the `toolbar` slot is supplied, and comments when the `comments`
slot is supplied.

## Persistence adapter

Annotations are owned by `CphPdfAnnotationsProvider`, which the viewer mounts
internally, and persisted through a backend you pass to the viewer:

```tsx
import { CphPdfViewer, type CphPdfAnnotationAdapter } from "@nickrobison/colophon-pdf";

<CphPdfViewer source={source} annotationAdapter={myAdapter} />;
```

The adapter contract:

```ts
interface CphPdfAnnotationAdapter {
  load(documentId: string): Promise<readonly CphPdfAnnotation[]>;
  save(documentId: string, annotations: readonly CphPdfAnnotation[]): Promise<void>;
  autoSave?: "debounced" | "manual" | "none";
}
```

`autoSave` defaults to `"debounced"`; pass `"manual"` for explicit saves or
`"none"` to disable autosave. The provider exposes `{ annotations, status,
dirty, save, rollback }` via `useCphPdfAnnotations`.

## Self-hosting and strict CSP

`CphPdfViewer` accepts an engine instance or factory; the default engine is
created with `createCphPdfEngine`. Self-hosting the runtime assets means pointing
the engine at your own worker / WASM / encoder-worker delivery:

```ts
import { createCphPdfEngine } from "@nickrobison/colophon-pdf";

const engine = createCphPdfEngine({
  assetsUrl: "/vendor/embedpdf", // + "embedpdf.wasm" by convention
  worker: "/workers/embedpdf.mjs",
  encoderWorker: "/workers/embedpdf-encoder.mjs",
});
```

Under a strict Content-Security-Policy, allow the worker and WebAssembly sources
for the engine runtime; the engine allocates neither until a document is opened.

## Build your own UI

The headless EmbedPDF hooks are re-exported so consumers never import
`@embedpdf/*` directly, but only inside a `CphPdfViewer` (or page-state provider)
subtree:

- `useCphPdfAnnotations` / the re-exported EmbedPDF annotation hooks
  (`useAnnotation`, `useAnnotationState`, `useComments`, `useCommentThreads`, …)
- `usePdfPageState` — current page, page count, navigation
- `useCphPdfViewerPrefs` — tool, zoom, density, theme prefs
- `useCphPdfZoom` — zoom slice only (`zoom`, `setZoom`, `zoomIn`/`zoomOut`,
  `canZoomIn`/`canZoomOut`, `minZoom`/`maxZoom`) for an app-owned zoom control

## Controlled zoom

`CphPdfViewer` can own the zoom through a controlled `zoom` prop (a factor,
`1` = 100%). Pair it with `onZoomChange`, which fires whenever the user moves
the stage on their own (buttons, pinch, wheel):

```tsx
const [zoom, setZoom] = useState(1);

<CphPdfViewer source={source} zoom={zoom} onZoomChange={setZoom}>
  <div className="cph-pdf-toolbar" role="toolbar" aria-label="Document tools">
    <CphPdfZoom />
    <CphPdfZoomSlider />
  </div>
  <CphPdfStage layoutMode="single" />
</CphPdfViewer>;
```

While `zoom` is set the prop is the truth: the stage follows it, and
`zoomIn`/`zoomOut` compute the next round level from it instead of stepping the
stage behind the owner's back. Omit `zoom` for the uncontrolled default, where
the stage stays the source of truth. `minZoom`/`maxZoom` (defaults `0.75` and
`1.5`) gate the ± buttons, the slider's ends, and the can-zoom flags.

## Components

| Component           | Purpose                                                                      |
| ------------------- | ---------------------------------------------------------------------------- |
| `CphPdfViewer`      | Document shell: engine, plugins, providers.                                  |
| `CphPdfStage`       | Page canvas; `annotationLayer`, `search` toggles.                            |
| `CphPdfToolGroup`   | Read / Highlight / Comment tool switching.                                   |
| `CphPdfSearch`      | Query, debounce, hits → results, jump.                                       |
| `CphPdfZoom`        | Out / in / level readout with bounds.                                        |
| `CphPdfZoomSlider`  | Discrete slider with a hover/drag level bubble.                              |
| `CphPdfDensity`     | Comfortable / compact / dense.                                               |
| `CphPdfThemeToggle` | Light / dark.                                                                |
| `CphPdfPageNav`     | Previous / next + live indicator.                                            |
| `CphPdfOutline`     | Document outline tree.                                                       |
| `CphPdfThumbnails`  | Page-thumbnail rail; click → jump.                                           |
| `CphPdfComments`    | Collapsible per-page comment threads.                                        |
| `CphPdfWorkspace`   | Generic three-pane studio layout (masthead, rail, toolbar, stage, comments). |
| `CphPdfSaveState`   | Polite live region: saved / unsaved.                                         |

## Scripts

| Script               | Purpose                                               |
| -------------------- | ----------------------------------------------------- |
| `build`              | Type-check, then bundle with Vite.                    |
| `lint`               | `tsc --noEmit` against the package tsconfig.          |
| `test`               | Vitest with V8 coverage.                              |
| `storybook`          | Storybook dev server on port 6410.                    |
| `build-storybook`    | Static Storybook build.                               |
| `test-storybook`     | Run story interaction + a11y tests (Firefox, WebKit). |
| `test:e2e`           | Playwright e2e against the built Storybook.           |
| `playwright:install` | Install Firefox + WebKit browsers.                    |

## License

MIT
