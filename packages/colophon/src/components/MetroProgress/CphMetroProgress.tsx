import { Fragment, type ReactElement } from "react";

export type CphMetroProgressStage = "done" | "progress" | "todo";

export interface CphMetroProgressProps {
  /** Ordered stage statuses; each becomes a stop and the track leading into it. */
  stages: readonly CphMetroProgressStage[];
  /** Current stage label shown beside the stops. */
  label: string;
  /** Grows the tracks from the left on mount. */
  animated?: boolean;
  className?: string;
}

/** Research-stage progress line with an accessible completion summary. Renders one stop per stage. */
export function CphMetroProgress({
  stages,
  label,
  animated = false,
  className = "",
}: Readonly<CphMetroProgressProps>): ReactElement {
  const done = stages.filter((stage) => stage === "done").length;
  const ariaLabel = `${label}: ${done} of ${stages.length} stages completed`;
  const stops: ReactElement[] = [];
  const seen = new Map<CphMetroProgressStage, number>();
  for (const stage of stages) {
    // Stryker disable next-line ArithmeticOperator
    const occurrence = (seen.get(stage) ?? 0) + 1;
    seen.set(stage, occurrence);
    stops.push(
      <Fragment key={`${stage}-${occurrence}`}>
        {stops.length > 0 && (
          <i className={`cph-metro-progress__track cph-metro-progress__track--${stage}`} />
        )}
        <span className={`cph-metro-progress__stop cph-metro-progress__stop--${stage}`} />
      </Fragment>,
    );
  }

  return (
    <div
      aria-label={ariaLabel}
      className={["cph-metro-progress", animated ? "cph-metro-progress--animated" : "", className]
        .filter(Boolean)
        .join(" ")}
      role="img"
    >
      <div aria-hidden="true" className="cph-metro-progress__line">
        {stops}
      </div>
      <span aria-hidden="true" className="cph-metro-progress__label">
        {label}
      </span>
    </div>
  );
}
