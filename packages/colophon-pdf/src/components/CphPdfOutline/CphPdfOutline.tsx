import { useOutline, useOutlineState } from "@embedpdf/react";
import { CphButton } from "@nickrobison/colophon";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

export interface CphPdfOutlineProps {
  /** Collapses the whole panel; omit for uncontrolled default. */
  collapsed?: boolean;
  /** Fired when the panel collapse toggle is used. */
  onCollapsedChange?: (collapsed: boolean) => void;
  className?: string;
}

const NO_OUTLINE_MESSAGE = "This document has no outline";

/**
 * Document outline panel: the document's outline tree (the TOC), backed by
 * EmbedPDF's outline capability. Each item jumps to its page via the engine;
 * the item matching the current page is marked current. Sections with children
 * collapse/expand. Reads its own state through the engine's outline state.
 */
export function CphPdfOutline({
  collapsed,
  onCollapsedChange,
  className = "",
}: Readonly<CphPdfOutlineProps>) {
  const outline = useOutline();
  const outlineState = useOutlineState();
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const isCollapsed = collapsed ?? internalCollapsed;

  useEffect(() => {
    if (outlineState.status === "idle") void outline.ensureLoaded();
  }, [outline, outlineState.status]);

  const toggleCollapsed = () => {
    const next = !isCollapsed;
    setInternalCollapsed(next);
    onCollapsedChange?.(next);
  };

  const rows = outlineState.rows;
  const status = outlineState.status;
  const failed = status === "error";
  const loading = status === "loading";
  const empty = status === "ready" && rows.length === 0;

  const tree = (
    <nav aria-label="Table of contents">
      <ul className="cph-pdf-outline__list" role="tree" aria-label="Table of contents">
        {rows.map((row) => {
          const isCurrent = outlineState.current?.objectNumber === row.item.ref.objectNumber;
          const content: ReactNode = (
            <>
              {row.hasChildren ? (
                <CphButton
                  variant="text"
                  className="cph-pdf-outline__disclosure"
                  onPress={() => outline.toggle(row.item.ref)}
                  aria-label={`Toggle ${row.item.title}`}
                >
                  {row.expanded ? (
                    <ChevronDown size={14} aria-hidden={true} />
                  ) : (
                    <ChevronRight size={14} aria-hidden={true} />
                  )}
                </CphButton>
              ) : null}
              <CphButton
                variant="text"
                className="cph-pdf-outline__entry"
                onPress={() => void outline.activate(row.item.ref)}
              >
                {row.item.title}
              </CphButton>
            </>
          );
          return (
            // eslint-disable-next-line jsx-a11y/no-noninteractive-element-to-interactive-role
            <li
              key={row.item.ref.objectNumber}
              role="treeitem"
              aria-level={row.depth + 1}
              aria-expanded={row.hasChildren ? row.expanded : undefined}
              aria-selected={isCurrent}
              aria-current={isCurrent ? "page" : undefined}
            >
              {content}
            </li>
          );
        })}
      </ul>
    </nav>
  );

  let body: ReactNode;
  if (isCollapsed) {
    body = null;
  } else if (failed) {
    body = <p className="cph-pdf-outline__empty">Outline unavailable.</p>;
  } else if (loading) {
    body = <p className="cph-pdf-outline__empty">Loading outline…</p>;
  } else if (empty) {
    body = <p className="cph-pdf-outline__empty">{NO_OUTLINE_MESSAGE}</p>;
  } else {
    body = tree;
  }

  return (
    <aside
      className={["cph-pdf-outline", className].filter(Boolean).join(" ")}
      aria-label="Document outline"
    >
      <div className="cph-pdf-outline__heading">
        <span className="cph-pdf-outline__title">Contents</span>
        <CphButton
          variant="text"
          className="cph-pdf-outline__toggle"
          onPress={toggleCollapsed}
          aria-label={isCollapsed ? "Show outline" : "Hide outline"}
        >
          {isCollapsed ? "Show" : "Hide"}
        </CphButton>
      </div>
      {isCollapsed ? null : body}
    </aside>
  );
}
