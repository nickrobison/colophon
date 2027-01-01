import type { ReactElement, ReactNode } from "react";

import { useCphDensityValue } from "../../theme/cphContext";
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
  /**
   * Layout size variant. "hero" applies the large hero typography for page
   * headings used as a hero (e.g. the forms and tables demo pages). Defaults
   * to "default".
   */
  size?: "default" | "hero";
  className?: string;
}

/** Page-opening heading with eyebrow, h1, description, and an optional actions rail. */
export function CphPageHeading({
  eyebrow,
  level = 1,
  title,
  description,
  actions,
  size = "default",
  className = "",
}: Readonly<CphPageHeadingProps>): ReactElement {
  const density = useCphDensityValue();
  const Title = `h${level}` as const;
  const sizeClass = size === "hero" ? "cph-page-heading--hero" : undefined;
  const headerClassName = [sizeClass, className].filter(Boolean).join(" ");
  return (
    <header className={composeClassName("cph-page-heading", headerClassName)}>
      <div className="cph-page-heading__body">
        {eyebrow !== undefined && <span className="cph-eyebrow">{eyebrow}</span>}
        <Title className="cph-page-heading__title">{title}</Title>
        {description !== undefined && density === "comfortable" && (
          <p className="cph-page-heading__description">{description}</p>
        )}
      </div>
      {actions !== undefined && <div className="cph-page-heading__actions">{actions}</div>}
    </header>
  );
}
