import type { ReactElement, ReactNode } from "react";

import { composeClassName } from "../../utils/composeClassName";

export interface CphPageHeadingProps {
  /** Small-mono eyebrow above the page title, e.g. "Research intelligence / 04 June 2025". */
  eyebrow?: ReactNode;
  /** Heading level for the page title. Defaults to 1. */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Page title. */
  title: ReactNode;
  /** Supporting description below the title. */
  description?: ReactNode;
  /** Trailing controls, e.g. a period selector or density control. */
  actions?: ReactNode;
  className?: string;
}

/** Page-opening heading with eyebrow, h1, description, and an optional actions rail. */
export function CphPageHeading({
  eyebrow,
  level = 1,
  title,
  description,
  actions,
  className = "",
}: Readonly<CphPageHeadingProps>): ReactElement {
  const Title = `h${level}` as const;
  return (
    <header className={composeClassName("cph-page-heading", className)}>
      <div className="cph-page-heading__body">
        {eyebrow !== undefined && <span className="cph-eyebrow">{eyebrow}</span>}
        <Title className="cph-page-heading__title">{title}</Title>
        {description !== undefined && (
          <p className="cph-page-heading__description">{description}</p>
        )}
      </div>
      {actions !== undefined && <div className="cph-page-heading__actions">{actions}</div>}
    </header>
  );
}
