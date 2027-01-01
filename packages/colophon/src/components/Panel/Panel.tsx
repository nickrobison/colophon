import type { ReactElement, ReactNode } from "react";

import { useCphDensityValue } from "../../theme/cphContext";
import { composeClassName } from "../../utils/composeClassName";

export interface CphPanelProps {
  /** Small mono eyebrow above the heading; omitted in dense density. */
  eyebrow?: ReactNode;
  heading: ReactNode;
  /** Supporting description shown beneath the heading; omitted outside comfortable density. */
  description?: ReactNode;
  /** Trailing controls in the heading, e.g. legend, badge, or view switcher. */
  actions?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}
/** @deprecated Use CphPanelProps. */
export type PanelProps = CphPanelProps;

export function CphPanel({
  eyebrow,
  heading,
  description,
  actions,
  footer,
  children,
  className = "",
}: Readonly<CphPanelProps>): ReactElement {
  const density = useCphDensityValue();
  return (
    <section className={composeClassName("cph-panel", className)}>
      <div className="cph-panel__heading">
        <div className="cph-panel__heading-main">
          {eyebrow !== undefined && density !== "dense" && (
            <span className="cph-eyebrow">{eyebrow}</span>
          )}
          {heading}
          {description !== undefined && density === "comfortable" && (
            <p className="cph-panel__description">{description}</p>
          )}
        </div>
        {actions !== undefined && <div className="cph-panel__actions">{actions}</div>}
      </div>
      <div className="cph-panel__body">{children}</div>
      {footer !== undefined && <footer className="cph-panel__footer">{footer}</footer>}
    </section>
  );
}
