import { Fragment, type ReactElement } from "react";

export type CphMetroProgressStage = "done" | "progress" | "todo";

export interface CphMetroProgressProps {
  /** Ordered stage statuses; each becomes a stop and the track leading into it. */
  stages: readonly CphMetroProgressStage[];
  /** Current stage label shown beside the stops. */
  label: string;
  className?: string;
}

/** Research-stage progress line with an accessible completion summary. Renders one stop per stage. */
export function CphMetroProgress({
  stages,
  label,
  className = "",
}: Readonly<CphMetroProgressProps>): ReactElement {
  const done = stages.filter((stage) => stage === "done").length;
  const ariaLabel = `${label}: ${done} of ${stages.length} stages completed`;

  return (
    <div
      aria-label={ariaLabel}
      className={["cph-metro-progress", className].filter(Boolean).join(" ")}
      role="img"
    >
      <div aria-hidden="true" className="cph-metro-progress__line">
        {stages.map((stage, index) => (
          // Fragments are positional: the track before each stop belongs to the
          // stop's index, and stage values can repeat.
          <Fragment key={index}>
            {index > 0 && (
              <i className={`cph-metro-progress__track cph-metro-progress__track--${stage}`} />
            )}
            <span className={`cph-metro-progress__stop cph-metro-progress__stop--${stage}`} />
          </Fragment>
        ))}
      </div>
      <span aria-hidden="true" className="cph-metro-progress__label">
        {label}
      </span>
    </div>
  );
}
