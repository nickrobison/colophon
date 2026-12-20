import { useOutline, useOutlineState } from "@embedpdf/react";
import { CphButton, composeClassName } from "@nickrobison/colophon";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Collection, Tree, TreeItem, TreeItemContent, type Key } from "react-aria-components";

export interface CphPdfOutlineProps {
  /** Collapses the whole panel; omit for uncontrolled default. */
  collapsed?: boolean;
  /** Fired when the panel collapse toggle is used. */
  onCollapsedChange?: (collapsed: boolean) => void;
  className?: string;
}

const NO_OUTLINE_MESSAGE = "This document has no outline";

interface OutlineRowShape {
  readonly depth: number;
  readonly item: {
    readonly ref: { readonly objectNumber: number };
    readonly title: string;
  };
}

interface OutlineTreeNode<T> {
  readonly key: string;
  readonly row: T;
  readonly children: OutlineTreeNode<T>[];
}

/** Nest the visible depth-first outline rows into the tree the collection API expects. */
function buildOutlineTree<T extends OutlineRowShape>(rows: readonly T[]): OutlineTreeNode<T>[] {
  const roots: OutlineTreeNode<T>[] = [];
  const stack: OutlineTreeNode<T>[] = [];
  for (const row of rows) {
    const node: OutlineTreeNode<T> = {
      key: String(row.item.ref.objectNumber),
      row,
      children: [],
    };
    while (stack.length > row.depth) stack.pop();
    const parent = stack.at(-1);
    if (parent) {
      parent.children.push(node);
    } else {
      roots.push(node);
    }
    stack.push(node);
  }
  return roots;
}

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

  const treeItems = buildOutlineTree(rows);
  const expandedKeys = new Set<Key>(
    rows.filter((row) => row.expanded).map((row) => String(row.item.ref.objectNumber)),
  );

  const handleExpandedChange = (keys: Set<Key>) => {
    for (const row of rows) {
      const key = String(row.item.ref.objectNumber);
      const willExpand = keys.has(key);
      if (willExpand !== row.expanded) {
        outline.toggle(row.item.ref);
      }
    }
  };

  const renderTreeItem = (node: OutlineTreeNode<(typeof rows)[number]>): ReactNode => {
    const { row } = node;
    const isCurrent = outlineState.current?.objectNumber === row.item.ref.objectNumber;
    return (
      <TreeItem
        id={node.key}
        textValue={row.item.title}
        hasChildItems={row.hasChildren}
        className="cph-pdf-outline__item"
      >
        <TreeItemContent>
          {row.hasChildren ? (
            <CphButton slot="chevron" variant="text" className="cph-pdf-outline__disclosure">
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
            {...(isCurrent ? { "aria-current": "page" as const } : {})}
            onPress={() => outline.activate(row.item.ref)}
          >
            {row.item.title}
          </CphButton>
        </TreeItemContent>
        {node.children.length > 0 ? (
          <Collection items={node.children}>{renderTreeItem}</Collection>
        ) : null}
      </TreeItem>
    );
  };

  const tree = (
    <nav aria-label="Table of contents">
      <Tree
        aria-label="Table of contents"
        className="cph-pdf-outline__list"
        items={treeItems}
        expandedKeys={expandedKeys}
        onExpandedChange={handleExpandedChange}
        selectionMode="none"
      >
        {renderTreeItem}
      </Tree>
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
    <aside className={composeClassName("cph-pdf-outline", className)} aria-label="Document outline">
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
