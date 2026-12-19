import type { ReactElement, ReactNode } from "react";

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
}

/** Page anchor navigation rail ("On this page"). */
export function CphTableOfContents({
  items,
  heading = "On this page",
  ariaLabel = "On this page",
  className = "",
}: Readonly<CphTableOfContentsProps>): ReactElement {
  return (
    <nav aria-label={ariaLabel} className={composeClassName("cph-toc", className)}>
      {heading !== null && <span className="cph-toc__heading cph-eyebrow">{heading}</span>}
      <ul className="cph-toc__list">
        {items.map((item) => (
          <li key={item.id}>
            <a className="cph-toc__link" href={`#${item.id}`}>
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
