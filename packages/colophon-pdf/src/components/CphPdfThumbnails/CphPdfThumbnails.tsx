import { RenderLayer, Stage, useStage, type PageContextValue } from "@embedpdf/react";
import { CphButton } from "@nickrobison/colophon";
import { useEffect, useState, type CSSProperties } from "react";

import { usePdfPageState } from "../../pdf/pageStateContext";
import { CPH_PDF_THUMBNAIL_TOKEN } from "../../pdf/thumbnailStage";

export interface CphPdfThumbnailsProps {
  /** Collapses the whole panel; omit for uncontrolled default. */
  collapsed?: boolean;
  /** Fired when the panel collapse toggle is used. */
  onCollapsedChange?: ((collapsed: boolean) => void) | undefined;
  className?: string;
}

/**
 * Page-thumbnail panel: a second stage lens (`cph-pdf-thumbnails`) rendering one
 * thumbnail per page via the render plugin, with click → jump to that page.
 * Follows the main view's current page. Reads page state from the shared
 * {@link usePdfPageState}, so it stays in sync with scrolling and nav.
 */
export function CphPdfThumbnails({
  collapsed,
  onCollapsedChange,
  className = "",
}: CphPdfThumbnailsProps) {
  const { page, pageCount, goTo } = usePdfPageState();
  const stage = useStage();
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const isCollapsed = collapsed ?? internalCollapsed;

  useEffect(() => {
    if (pageCount === 0) return;
    stage.reveal(page - 1);
  }, [page, pageCount, stage]);

  const toggleCollapsed = () => {
    const next = !isCollapsed;
    setInternalCollapsed(next);
    onCollapsedChange?.(next);
  };

  if (isCollapsed) return null;

  const noDocument = pageCount === 0;

  return (
    <div className={["cph-pdf-thumbnails", className].filter(Boolean).join(" ")}>
      <div className="cph-pdf-thumbnails__heading">
        <span className="cph-pdf-thumbnails__title">Page previews</span>
        <CphButton
          variant="text"
          className="cph-pdf-thumbnails__toggle"
          onPress={toggleCollapsed}
          aria-label={isCollapsed ? "Show previews" : "Hide previews"}
        >
          {isCollapsed ? "Show" : "Hide"}
        </CphButton>
      </div>
      {!isCollapsed ? (
        <Stage
          token={CPH_PDF_THUMBNAIL_TOKEN}
          className="cph-pdf-thumbnails__stage"
          style={{ height: "100%" } as CSSProperties}
        >
          {(pageContext: PageContextValue) => (
            <>
              <RenderLayer thumbnail />
              {!noDocument && (
                <CphButton
                  key={pageContext.pageIndex}
                  variant="nav"
                  className="cph-pdf-thumbnails__thumb"
                  onPress={() => goTo(pageContext.pageIndex + 1)}
                  aria-label={`Go to page ${pageContext.pageIndex + 1}`}
                  aria-current={page === pageContext.pageIndex + 1 ? "true" : "false"}
                >
                  <span className="cph-pdf-thumbnails__label">
                    Page {pageContext.pageIndex + 1}
                  </span>
                </CphButton>
              )}
            </>
          )}
        </Stage>
      ) : null}
    </div>
  );
}
