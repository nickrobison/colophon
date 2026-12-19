import { composeClassName } from "@nickrobison/colophon";
import type { ReactElement, ReactNode } from "react";

export interface CphPdfWorkspaceProps {
  /** Optional top masthead (document title, save state, theme). */
  masthead?: ReactNode;
  /** Optional toolbar rendered above the stage. */
  toolbar?: ReactNode;
  /** Optional thumbnails rail panel. */
  thumbnails?: ReactNode;
  /** Optional outline rail panel. */
  outline?: ReactNode;
  /** Optional comments panel. */
  comments?: ReactNode;
  /** Accessible name for the rail landmark; defaults to "Document navigation". */
  railLabel?: string;
  /** Accessible name for the toolbar; defaults to "Document toolbar". */
  toolbarLabel?: string;
  /** Accessible name for the stage landmark; defaults to "Document stage". */
  stageLabel?: string;
  /** Accessible name for the comments landmark; defaults to "Comments". */
  commentsLabel?: string;
  /** The stage content (typically CphPdfStage). */
  children: ReactNode;
  className?: string;
}

/** Full-height document-studio workspace: masthead, rails, toolbar, stage, comments. */
export function CphPdfWorkspace({
  masthead,
  toolbar,
  thumbnails,
  outline,
  comments,
  railLabel = "Document navigation",
  toolbarLabel = "Document toolbar",
  stageLabel = "Document stage",
  commentsLabel = "Comments",
  children,
  className = "",
}: Readonly<CphPdfWorkspaceProps>): ReactElement {
  const hasRail = thumbnails !== undefined || outline !== undefined;
  return (
    <div className={composeClassName("cph-pdf-workspace", className)}>
      {masthead !== undefined && (
        <header className="cph-pdf-workspace__masthead">{masthead}</header>
      )}
      <div className="cph-pdf-workspace__body">
        {hasRail && (
          <aside className="cph-pdf-workspace__rail" aria-label={railLabel}>
            {thumbnails !== undefined && (
              <div className="cph-pdf-workspace__rail-panel">{thumbnails}</div>
            )}
            {outline !== undefined && (
              <div className="cph-pdf-workspace__rail-panel">{outline}</div>
            )}
          </aside>
        )}
        <div className="cph-pdf-workspace__main">
          {toolbar !== undefined && (
            <div className="cph-pdf-workspace__toolbar" role="toolbar" aria-label={toolbarLabel}>
              {toolbar}
            </div>
          )}
          <section className="cph-pdf-workspace__stage" aria-label={stageLabel}>
            {children}
          </section>
        </div>
        {comments !== undefined && (
          <aside className="cph-pdf-workspace__comments" aria-label={commentsLabel}>
            {comments}
          </aside>
        )}
      </div>
    </div>
  );
}
