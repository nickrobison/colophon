import type { ReactElement, ReactNode } from "react";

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
  /** Optional stable id; label is used when omitted. */
  id?: string;
  label: ReactNode;
  /** Marker glyph; defaults to "dot". */
  marker?: CphLegendMarker;
  /** Token-backed tone; defaults to "neutral". */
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
  return (
    <ul
      className={["cph-legend", className].filter(Boolean).join(" ")}
      {...(ariaLabel !== undefined ? { "aria-label": ariaLabel } : {})}
    >
      {items.map((item) => {
        const marker = item.marker ?? "dot";
        const tone = item.tone ?? "neutral";
        return (
          <li key={item.id ?? String(item.label)} className="cph-legend__item">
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
