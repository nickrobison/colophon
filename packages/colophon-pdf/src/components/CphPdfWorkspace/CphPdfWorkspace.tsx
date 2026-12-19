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
  children,
  className = "",
}: Readonly<CphPdfWorkspaceProps>): ReactElement {
  const hasRail = thumbnails !== undefined || outline !== undefined;
  return (
    <div className={["cph-pdf-workspace", className].filter(Boolean).join(" ")}>
      {masthead !== undefined && (
        <header className="cph-pdf-workspace__masthead">{masthead}</header>
      )}
      <div className="cph-pdf-workspace__body">
        {hasRail && (
          <div className="cph-pdf-workspace__rail">
            {thumbnails !== undefined && (
              <div className="cph-pdf-workspace__rail-panel">{thumbnails}</div>
            )}
            {outline !== undefined && (
              <div className="cph-pdf-workspace__rail-panel">{outline}</div>
            )}
          </div>
        )}
        <div className="cph-pdf-workspace__main">
          {toolbar !== undefined && <div className="cph-pdf-workspace__toolbar">{toolbar}</div>}
          <div className="cph-pdf-workspace__stage">{children}</div>
        </div>
        {comments !== undefined && <div className="cph-pdf-workspace__comments">{comments}</div>}
      </div>
    </div>
  );
}
