import type { ReactElement, ReactNode } from "react";

import { CphBadge, type CphBadgeTone } from "../Badge/Badge";

export interface CphEvidenceLedgerItem {
  /** Optional stable id; falls back to title/year. */
  id?: string;
  year: ReactNode;
  title: ReactNode;
  meta?: ReactNode;
  tag?: ReactNode;
  tagTone?: CphBadgeTone;
}

export interface CphEvidenceLedgerProps {
  items: readonly CphEvidenceLedgerItem[];
  /** Accessible name for the ledger list. */
  ariaLabel?: string;
  /** Shown when items is empty. */
  emptyMessage?: ReactNode;
  className?: string;
}

/** Recently connected evidence ledger: year, source title/meta, and optional tag. */
export function CphEvidenceLedger({
  items,
  ariaLabel,
  emptyMessage = "No recently connected evidence.",
  className = "",
}: Readonly<CphEvidenceLedgerProps>): ReactElement {
  return (
    <div className={["cph-evidence-ledger", className].filter(Boolean).join(" ")}>
      {items.length === 0 ? (
        <p className="cph-evidence-ledger__empty">{emptyMessage}</p>
      ) : (
        <ul
          className="cph-evidence-ledger__list"
          {...(ariaLabel !== undefined ? { "aria-label": ariaLabel } : {})}
        >
          {items.map((item) => {
            const hasTag = item.tag !== undefined;
            return (
              <li
                key={item.id ?? `${String(item.year)}-${String(item.title)}`}
                className={[
                  "cph-evidence-ledger__row",
                  hasTag ? "" : "cph-evidence-ledger__row--without-tag",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <span className="cph-evidence-ledger__year">{item.year}</span>
                <span className="cph-evidence-ledger__title">
                  <strong>{item.title}</strong>
                  {item.meta !== undefined && (
                    <small className="cph-evidence-ledger__meta">{item.meta}</small>
                  )}
                </span>
                {hasTag && (
                  <CphBadge
                    className="cph-evidence-ledger__tag"
                    {...(item.tagTone !== undefined ? { tone: item.tagTone } : {})}
                  >
                    {item.tag}
                  </CphBadge>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
