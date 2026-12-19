import type { ReactElement, ReactNode } from "react";

export interface CphPageHeadingProps {
  /** Small-mono eyebrow above the page title, e.g. "Research intelligence / 04 June 2025". */
  eyebrow?: ReactNode;
  /** Page title rendered as the h1. */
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
  title,
  description,
  actions,
  className = "",
}: Readonly<CphPageHeadingProps>): ReactElement {
  return (
    <header className={["cph-page-heading", className].filter(Boolean).join(" ")}>
      <div className="cph-page-heading__body">
        {eyebrow !== undefined && <span className="cph-eyebrow">{eyebrow}</span>}
        <h1 className="cph-page-heading__title">{title}</h1>
        {description !== undefined && (
          <p className="cph-page-heading__description">{description}</p>
        )}
      </div>
      {actions !== undefined && <div className="cph-page-heading__actions">{actions}</div>}
    </header>
  );
}
