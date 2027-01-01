import type { ReactElement, ReactNode } from "react";

import { composeClassName } from "../../utils/composeClassName";

export type CphLegendMarker = "dot" | "stop" | "line";
export type CphLegendTone =
  | "primary"
  | "neutral"
  | "done"
  | "progress"
  | "todo"
  | "error"
  | "warning";

export interface CphLegendItem {
  /** Stable id, used as the React key. Labels are React nodes and need not be strings. */
  id: string;
  label: ReactNode;
  /** Marker glyph; defaults to "dot". */
  marker?: CphLegendMarker;
  /**
   * Token-backed tone; defaults to "neutral". Combinations without a dedicated
   * rule fall back to the neutral marker for that glyph.
   */
  tone?: CphLegendTone;
}

export interface CphLegendProps {
  items: readonly CphLegendItem[];
  /** Accessible name for the legend list. */
  ariaLabel?: string;
  className?: string;
}

/** Dot/stop/line legend key for graphs, progress, and charts. */
export function CphLegend({
  items,
  ariaLabel,
  className = "",
}: Readonly<CphLegendProps>): ReactElement {
  // Stryker disable next-line ConditionalExpression
  const legendAriaLabel = ariaLabel !== undefined ? { "aria-label": ariaLabel } : {};
  return (
    <ul className={composeClassName("cph-legend", className)} {...legendAriaLabel}>
      {items.map((item) => {
        const marker = item.marker ?? "dot";
        const tone = item.tone ?? "neutral";
        return (
          <li key={item.id} className="cph-legend__item">
            <i
              aria-hidden="true"
              className={`cph-legend__marker cph-legend__marker--${marker} cph-legend__marker--${tone}`}
            />
            <span>{item.label}</span>
          </li>
        );
      })}
    </ul>
  );
}
