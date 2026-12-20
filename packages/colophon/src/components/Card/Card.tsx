import { type ReactNode } from "react";

import { useControllableState } from "../../hooks/useControllableState";
import { composeClassName } from "../../utils/composeClassName";
import { CphBadge } from "../Badge/Badge";
import { CphButton } from "../Button/CphButton";
import { CphIcon } from "../Icon/CphIcon";
import { CphMetroProgress, type CphMetroProgressStage } from "../MetroProgress/CphMetroProgress";

function resolveStageTone(stageLabel: string): "sage" | "orange" | "neutral" {
  if (stageLabel === "Complete") {
    return "sage";
  }
  if (stageLabel === "Synthesis") {
    return "orange";
  }
  return "neutral";
}

export interface CphCardProps {
  /** Archival identifier shown beneath the title, e.g. "KPL-041". */
  id: string;
  title: string;
  owner: string;
  sources: number;
  stageLabel: string;
  note: string;
  concepts: string[];
  /** Zero-based card position; renders "CASE 01" etc. in the folio unless folio is set. */
  index?: number;
  /** Custom folio content; takes precedence over the CASE index label. */
  folio?: ReactNode;
  /** Research stage stops; renders CphMetroProgress when supplied. */
  stages?: readonly CphMetroProgressStage[];
  /** Revision timestamp shown as "Revised {updated}" in the footer. */
  updated?: ReactNode;
  /**
   * Controlled expanded state; pair with onExpandedChange. Omit (or pass
   * `undefined`) to manage expansion internally via `defaultExpanded`.
   */
  expanded?: boolean;
  /** Initial expanded state for uncontrolled usage; defaults to false. */
  defaultExpanded?: boolean;
  /**
   * Called with the next expanded state on every toggle, in controlled and
   * uncontrolled usage.
   */
  onExpandedChange?: (expanded: boolean) => void;
  /** Renders an "Open full inquiry" action inside the expanded note. */
  onOpenInquiry?: () => void;
  featured?: boolean;
}
export function CphCard({
  id,
  title,
  owner,
  sources,
  stageLabel,
  note,
  concepts,
  index,
  folio,
  stages,
  updated,
  expanded,
  defaultExpanded = false,
  onExpandedChange,
  onOpenInquiry,
  featured = false,
}: Readonly<CphCardProps>) {
  const { value: isExpanded, setValue: setExpanded } = useControllableState<boolean>({
    ...(expanded !== undefined ? { value: expanded } : { defaultValue: defaultExpanded }),
    ...(onExpandedChange !== undefined ? { onChange: onExpandedChange } : {}),
  });

  const featuredClass = featured ? " cph-card--featured" : "";
  const actionLabel = isExpanded ? "Close note" : "Read note";
  const folioLabel =
    folio ?? (index !== undefined ? `CASE ${String(index + 1).padStart(2, "0")}` : undefined);

  return (
    <article className={composeClassName("cph-card", featuredClass)}>
      <div className="cph-card__folio">
        {folioLabel !== undefined && <span>{folioLabel}</span>}
        <CphBadge tone={resolveStageTone(stageLabel)}>{stageLabel}</CphBadge>
      </div>
      <div className="cph-card__heading">
        <span>{id}</span>
        <h3>{title}</h3>
        <p>
          {owner} · {sources} indexed sources
        </p>
      </div>
      {stages !== undefined && (
        <div className="cph-card__progress">
          <CphMetroProgress animated stages={stages} label={stageLabel} />
        </div>
      )}
      <div className="cph-card__concepts">
        {concepts.map((concept) => (
          <CphBadge key={concept}>{concept}</CphBadge>
        ))}
      </div>
      <div className="cph-card__footer">
        {updated !== undefined && <span>Revised {updated}</span>}
        <CphButton
          variant="text"
          aria-expanded={isExpanded}
          aria-label={actionLabel}
          className={`cph-card__toggle${isExpanded ? " cph-card__toggle--open" : ""}`}
          onPress={() => setExpanded(!isExpanded)}
        >
          <span>{actionLabel}</span>
          <CphIcon name="chevron" size={15} />
        </CphButton>
      </div>
      {isExpanded && (
        <div className="cph-card__note">
          <span className="cph-eyebrow">Research note</span>
          <p>{note}</p>
          {onOpenInquiry !== undefined && (
            <CphButton variant="text" onPress={onOpenInquiry}>
              <span>Open full inquiry</span>
              <CphIcon name="arrow" size={15} />
            </CphButton>
          )}
        </div>
      )}
    </article>
  );
}
export type { ReactNode } from "react";
