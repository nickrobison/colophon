import type { ReactElement, ReactNode } from "react";

import { composeClassName } from "../../utils/composeClassName";

export interface CphSectionHeadingProps {
  /** Index/eyebrow shown in the leading rail, e.g. "01 / Field anatomy". */
  index?: ReactNode;
  /** Section heading rendered as h2 (default) or h3. */
  title: ReactNode;
  /** Supporting description under the heading. */
  description?: ReactNode;
  /** Heading level; defaults to 2. */
  level?: 2 | 3;
  /** Trailing slot for badges, legends, or density controls. */
  meta?: ReactNode;
  className?: string;
}

/** Indexed section heading with optional description and trailing meta slot. */
export function CphSectionHeading({
  index,
  title,
  description,
  level = 2,
  meta,
  className = "",
}: Readonly<CphSectionHeadingProps>): ReactElement {
  const HeadingTag = level === 3 ? "h3" : "h2";
  return (
    <header className={composeClassName("cph-section-heading", className)}>
      {index !== undefined && (
        <span className="cph-section-heading__index cph-eyebrow">{index}</span>
      )}
      <div className="cph-section-heading__body">
        <HeadingTag className="cph-section-heading__title">{title}</HeadingTag>
        {description !== undefined && (
          <p className="cph-section-heading__description">{description}</p>
        )}
      </div>
      {meta !== undefined && <div className="cph-section-heading__meta">{meta}</div>}
    </header>
  );
}
