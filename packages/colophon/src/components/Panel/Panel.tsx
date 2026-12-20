import type { ReactElement, ReactNode } from "react";

import { composeClassName } from "../../utils/composeClassName";

export interface CphPanelProps {
  heading: ReactNode;
  /** Supporting description shown beneath the heading. */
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
  heading,
  description,
  actions,
  footer,
  children,
  className = "",
}: Readonly<CphPanelProps>): ReactElement {
  return (
    <section className={composeClassName("cph-panel", className)}>
      <div className="cph-panel__heading">
        <div className="cph-panel__heading-main">
          {heading}
          {description !== undefined && <p className="cph-panel__description">{description}</p>}
        </div>
        {actions !== undefined && <div className="cph-panel__actions">{actions}</div>}
      </div>
      <div className="cph-panel__body">{children}</div>
      {footer !== undefined && <footer className="cph-panel__footer">{footer}</footer>}
    </section>
  );
}
