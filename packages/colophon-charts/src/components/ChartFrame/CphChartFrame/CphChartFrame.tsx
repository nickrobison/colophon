import type { ReactNode } from "react";

import { composeClassName } from "../../../utils/composeClassName";

/** Props for {@link CphChartFrame}. */
export interface CphChartFrameProps {
  /** Small mono eyebrow above the title, e.g. "A / Time series". */
  readonly index?: string;
  /** Serif chart title stating what the chart shows, in plain language. */
  readonly title: string;
  /** Supporting sentence under the title, right-aligned on wide cards. */
  readonly description?: string;
  /** Optional content for the top-right of the header. */
  readonly headerActions?: ReactNode;
  readonly children?: ReactNode;
  /** Optional class name for the outer element. */
  readonly className?: string;
}

/**
 * Card wrapper for a chart, carrying the core surface tokens (raised paper
 * background, line border, depth-l1 shadow, small radius) so charts sit
 * consistently beside cards and panels elsewhere in Colophon.
 */
export function CphChartFrame({
  index,
  title,
  description,
  headerActions,
  children,
  className,
}: CphChartFrameProps) {
  const classes = composeClassName("cph-chart-frame", className);

  return (
    <section className={classes}>
      <header className="cph-chart-frame__heading">
        <div className="cph-chart-frame__heading-main">
          {index ? <p className="cph-chart-frame__index">{index}</p> : null}
          <h2 className="cph-chart-frame__title">{title}</h2>
        </div>
        {headerActions ? (
          <div className="cph-chart-frame__heading-actions">{headerActions}</div>
        ) : null}
      </header>
      {description ? <p className="cph-chart-frame__description">{description}</p> : null}
      <div className="cph-chart-frame__body">{children}</div>
    </section>
  );
}
