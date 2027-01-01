import { type ReactNode } from "react";

import { useControllableState } from "../../hooks/useControllableState";
import { useCphDensityValue } from "../../theme/cphContext";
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

/**
 * Label for the card toggle. A ReactNode is used for both expansion states;
 * a function receives the expanded state to vary the label per state.
 */
export type CphInquiryCardActionLabel = ReactNode | ((expanded: boolean) => ReactNode);

export interface CphInquiryCardProps {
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
  /**
   * Toggle button label. Pass a ReactNode for a single label, or a function
   * that receives the expanded state to vary the label per state.
   * Defaults to "Read note" when collapsed and "Close note" when expanded.
   */
  actionLabel?: CphInquiryCardActionLabel;
  /** Separator between the owner and the source count in the heading meta line. Defaults to " · ". */
  metaSeparator?: string;
  /** Trailing phrase after the source count in the heading meta line. Defaults to "indexed sources". */
  sourcesSuffix?: string;
  /** Prefix for the revision line, before the updated timestamp. Defaults to "Revised". */
  revisedLabel?: string;
  /** Eyebrow for the expanded note block. Defaults to "Research note". */
  noteEyebrow?: string;
  /** Label for the "Open full inquiry" action shown with an expanded note. Defaults to "Open full inquiry". */
  openInquiryLabel?: string;
  /** Merge an additional class onto the card root. */
  className?: string;
  featured?: boolean;
}

const defaultInquiryCardActionLabel = (expanded: boolean): ReactNode =>
  expanded ? "Close note" : "Read note";

function resolveInquiryCardActionLabel(
  actionLabel: CphInquiryCardActionLabel | undefined,
  expanded: boolean,
): ReactNode {
  if (actionLabel === undefined) {
    return defaultInquiryCardActionLabel(expanded);
  }
  return typeof actionLabel === "function" ? actionLabel(expanded) : actionLabel;
}

export function CphInquiryCard({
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
  actionLabel,
  metaSeparator = " · ",
  sourcesSuffix = "indexed sources",
  revisedLabel = "Revised",
  noteEyebrow = "Research note",
  openInquiryLabel = "Open full inquiry",
  className = "",
  featured = false,
}: Readonly<CphInquiryCardProps>) {
  const density = useCphDensityValue();
  const { value: isExpanded, setValue: setExpanded } = useControllableState<boolean>({
    ...(expanded !== undefined ? { value: expanded } : { defaultValue: defaultExpanded }),
    ...(onExpandedChange !== undefined ? { onChange: onExpandedChange } : {}),
  });

  const modifiers = [featured ? "cph-card--featured" : "", className].filter(Boolean).join(" ");
  const actionText = resolveInquiryCardActionLabel(actionLabel, isExpanded);
  const actionAriaLabel = typeof actionText === "string" ? actionText : undefined;
  const folioLabel =
    folio ?? (index !== undefined ? `CASE ${String(index + 1).padStart(2, "0")}` : undefined);

  return (
    <article className={composeClassName("cph-card", modifiers)}>
      <div className="cph-card__folio">
        {folioLabel !== undefined && density !== "dense" && <span>{folioLabel}</span>}
        <CphBadge tone={resolveStageTone(stageLabel)}>{stageLabel}</CphBadge>
      </div>
      <div className="cph-card__heading">
        <span>{id}</span>
        <h3>{title}</h3>
        {density !== "dense" && (
          <p>
            {owner}
            {metaSeparator}
            {sources} {sourcesSuffix}
          </p>
        )}
      </div>
      {stages !== undefined && density !== "dense" && (
        <div className="cph-card__progress">
          <CphMetroProgress animated stages={stages} label={stageLabel} />
        </div>
      )}
      {density === "comfortable" && (
        <div className="cph-card__concepts">
          {concepts.map((concept) => (
            <CphBadge key={concept}>{concept}</CphBadge>
          ))}
        </div>
      )}
      <div className="cph-card__footer">
        {updated !== undefined && density !== "dense" && (
          <span>
            {revisedLabel} {updated}
          </span>
        )}
        <CphButton
          variant="text"
          aria-expanded={isExpanded}
          className={`cph-card__toggle${isExpanded ? " cph-card__toggle--open" : ""}`}
          onPress={() => setExpanded(!isExpanded)}
          {...(actionAriaLabel !== undefined ? { "aria-label": actionAriaLabel } : {})}
        >
          <span>{actionText}</span>
          <CphIcon name="chevron" size={15} />
        </CphButton>
      </div>
      {isExpanded && (
        <div className="cph-card__note">
          <span className="cph-eyebrow">{noteEyebrow}</span>
          <p>{note}</p>
          {onOpenInquiry !== undefined && (
            <CphButton variant="text" onPress={onOpenInquiry}>
              <span>{openInquiryLabel}</span>
              <CphIcon name="arrow" size={15} />
            </CphButton>
          )}
        </div>
      )}
    </article>
  );
}
export type { ReactNode } from "react";
