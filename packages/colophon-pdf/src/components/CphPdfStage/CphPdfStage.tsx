import {
  AnnotationLayer,
  RenderLayer,
  SearchLayer,
  Stage,
  useStage,
  type PageContextValue,
} from "@embedpdf/react";
import { composeClassName } from "@nickrobison/colophon";
import { useEffect, type CSSProperties, type ReactNode } from "react";

export interface CphPdfStageProps {
  /**
   * One page at a time (`"single"`, the default, mapped to the stage's `paged`
   * flow) or the whole document in one continuous scroll (`"continuous"`).
   */
  layoutMode?: "single" | "continuous";
  /**
   * Paint active search highlights on the page canvas via EmbedPDF's
   * `SearchLayer`. Default `true`; disable when the consumer replaces the
   * viewer's plugin set without `searchPlugin()`.
   */
  searchHighlights?: boolean;
  /**
   * Mount EmbedPDF's `AnnotationLayer` so annotations (highlights) draw above
   * the rendered page, at every zoom, aligned to the page layer. Default `true`;
   * disable when the consumer replaces the viewer's plugin set without the
   * annotation plugin.
   */
  annotationLayer?: boolean;
  /**
   * Optional per-page layer slots rendered in page space (they rotate with the
   * page's display rotation; coordinates are PDF points). Receives each
   * visible page's context; the rendered page itself is always mounted first,
   * so a layer can draw selection/annotation UI over it. Omit for the bare
   * rendered page.
   */
  children?: (page: PageContextValue) => ReactNode;
  className?: string;
  /** Sizing for the stage viewport — give it a height (e.g. `{ height: 600 }`). */
  style?: CSSProperties;
}

const FLOW_BY_LAYOUT: Record<
  NonNullable<CphPdfStageProps["layoutMode"]>,
  "paged" | "continuous"
> = {
  single: "paged",
  continuous: "continuous",
};

/**
 * The page canvas: EmbedPDF's `Stage` (scrolling, zoom-aware, virtualized by the
 * render plugin) with a `RenderLayer` that paints each page at every zoom.
 * Dimensions come from the consumer (`style`), matching the Kepler layout.
 * With `searchHighlights` (the default), a `SearchLayer` paints the active
 * match on the page canvas between render and consumer layers; with
 * `annotationLayer` (the default), an `AnnotationLayer` paints the document's
 * annotations (highlights) between render and consumer layers.
 */
export function CphPdfStage({
  layoutMode = "single",
  searchHighlights = true,
  annotationLayer = true,
  children,
  className,
  style,
}: Readonly<CphPdfStageProps>) {
  const stage = useStage();
  const flow = FLOW_BY_LAYOUT[layoutMode];

  // The stage owns its flow; patch only when the requested mode differs.
  useEffect(() => {
    if (stage.getSettings().flow !== flow) stage.updateSettings({ flow });
  }, [flow, stage]);

  return (
    <Stage
      className={composeClassName("cph-pdf-stage", className)}
      {...(style === undefined ? {} : { style })}
    >
      {(page) => (
        <>
          <RenderLayer />
          {annotationLayer ? <AnnotationLayer /> : null}
          {searchHighlights ? <SearchLayer /> : null}
          {children?.(page)}
        </>
      )}
    </Stage>
  );
}
