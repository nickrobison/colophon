import type { ReactElement, ReactNode } from "react";

export interface CphTopicListItem {
  /** Optional stable id; name is used when omitted. */
  id?: string;
  name: ReactNode;
  /** Secondary count/summary text, e.g. "842 sources". */
  count?: ReactNode;
  /** Topic value on the 0..max scale. Displayed as a percentage. */
  value: number;
  /** Scale maximum; defaults to 100. */
  max?: number;
}

export interface CphTopicListProps {
  items: readonly CphTopicListItem[];
  /** Accessible name for the topic list. */
  ariaLabel?: string;
  className?: string;
}

function percentOf(value: number, max: number): number {
  if (max <= 0) {
    return 0;
  }
  return Math.max(0, Math.min(100, (value / max) * 100));
}

function roundedPercent(value: number, max: number): number {
  if (max <= 0) {
    return 0;
  }
  return Math.round(Math.max(0, Math.min(100, (value / max) * 100)));
}

/** Ranked topic list with decorative meter bars and percentage values. */
export function CphTopicList({
  items,
  ariaLabel,
  className = "",
}: Readonly<CphTopicListProps>): ReactElement {
  return (
    <ol
      className={["cph-topic-list", className].filter(Boolean).join(" ")}
      {...(ariaLabel !== undefined ? { "aria-label": ariaLabel } : {})}
    >
      {items.map((item, index) => {
        const max = item.max ?? 100;
        const width = percentOf(item.value, max);
        const percent = roundedPercent(item.value, max);
        return (
          <li key={item.id ?? `${String(item.name)}-${index}`} className="cph-topic-list__row">
            <span aria-hidden="true" className="cph-topic-list__rank">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="cph-topic-list__body">
              <span className="cph-topic-list__meta">
                <strong>{item.name}</strong>
                {item.count !== undefined && <small>{item.count}</small>}
              </span>
              <span aria-hidden="true" className="cph-topic-list__track">
                <i className="cph-topic-list__fill" style={{ width: `${width}%` }} />
              </span>
            </span>
            <span aria-label={`${percent} percent`} className="cph-topic-list__value">
              {percent}%
            </span>
          </li>
        );
      })}
    </ol>
  );
}
