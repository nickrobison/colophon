import { useState } from "react";
import { Button } from "react-aria-components";

import { CphBadge } from "../Badge/Badge";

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
  id: string;
  title: string;
  owner: string;
  sources: number;
  stageLabel: string;
  note: string;
  concepts: string[];
  featured?: boolean;
  defaultExpanded?: boolean;
}
export function CphCard({
  id,
  title,
  owner,
  sources,
  stageLabel,
  note,
  concepts,
  featured = false,
  defaultExpanded = false,
}: Readonly<CphCardProps>) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const featuredClass = featured ? " cph-card--featured" : "";
  const actionLabel = expanded ? "Close note" : "Read note";
  return (
    <article className={["cph-card", featuredClass].filter(Boolean).join(" ")}>
      <div className="cph-card__folio">
        <span>{id}</span>
        <CphBadge tone={resolveStageTone(stageLabel)}>{stageLabel}</CphBadge>
      </div>
      <div className="cph-card__heading">
        <h3>{title}</h3>
        <p>
          {owner} · {sources} sources
        </p>
      </div>
      <div className="cph-card__concepts">
        {concepts.map((c) => (
          <CphBadge key={c}>{c}</CphBadge>
        ))}
      </div>
      <div className="cph-card__footer">
        <Button
          aria-expanded={expanded}
          aria-label={actionLabel}
          className="cph-btn cph-btn--text"
          onPress={() => setExpanded((v) => !v)}
        >
          {actionLabel}
        </Button>
      </div>
      {expanded && (
        <div className="cph-card__note">
          <span className="cph-eyebrow">Research note</span>
          <p>{note}</p>
        </div>
      )}
    </article>
  );
}
export type { ReactNode } from "react";
