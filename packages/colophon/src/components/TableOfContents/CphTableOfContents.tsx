import type { MouseEvent, ReactElement, ReactNode } from "react";

import { composeClassName } from "../../utils/composeClassName";

export interface CphTableOfContentsItem {
  /** Target element id; rendered as `href="#id"`. */
  id: string;
  label: ReactNode;
}

export interface CphTableOfContentsProps {
  items: readonly CphTableOfContentsItem[];
  /** Small heading above the list. Defaults to "On this page"; pass null to hide. */
  heading?: ReactNode;
  /** Accessible name for the navigation landmark. Defaults to "On this page". */
  ariaLabel?: string;
  className?: string;
  /**
   * Called when a link is clicked, with the click event and the item.
   * The anchor keeps its `href`; call `event.preventDefault()` in the handler
   * to keep the current route and handle the click yourself (for example,
   * scrolling to the target section).
   */
  onSelect?: (event: MouseEvent<HTMLAnchorElement>, item: CphTableOfContentsItem) => void;
}

/** Page anchor navigation rail ("On this page"). */
export function CphTableOfContents({
  items,
  heading = "On this page",
  ariaLabel = "On this page",
  className = "",
  onSelect,
}: Readonly<CphTableOfContentsProps>): ReactElement {
  return (
    <nav aria-label={ariaLabel} className={composeClassName("cph-toc", className)}>
      {heading !== null && <span className="cph-toc__heading cph-eyebrow">{heading}</span>}
      <ul className="cph-toc__list">
        {items.map((item) => (
          <li key={item.id}>
            <a
              className="cph-toc__link"
              href={`#${item.id}`}
              onClick={onSelect ? (event) => onSelect(event, item) : undefined}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
