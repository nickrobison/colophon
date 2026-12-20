import { Check } from "lucide-react";
import type { ReactElement } from "react";

export interface CphStep {
  label: string;
}

export interface CphStepIndicatorProps {
  /** Ordered step labels. Length defines the total step count. */
  steps: readonly CphStep[];
  /** Zero-based index of the current step. */
  current: number;
  /** Hide the "Step X of Y" count line below the step list. */
  hideCount?: boolean;
  className?: string;
}

export function CphStepIndicator(props: Readonly<CphStepIndicatorProps>): ReactElement {
  const { steps, current, hideCount = false, className = "" } = props;
  return (
    <nav aria-label="Form progress" className={`cph-steps ${className}`}>
      <ol className="cph-steps__list">
        {steps.map((step, index) => {
          const isComplete = index < current;
          const isCurrent = index === current;
          let state = "";
          if (isComplete) {
            state = " cph-steps__item--complete";
          } else if (isCurrent) {
            state = " cph-steps__item--current";
          }
          return (
            <li
              key={step.label}
              aria-current={isCurrent ? "step" : undefined}
              className={`cph-steps__item${state}`}
            >
              <span className="cph-steps__marker" aria-hidden="true">
                {isComplete ? <Check size={12} /> : index + 1}
              </span>
              <span className="cph-steps__label">{step.label}</span>
            </li>
          );
        })}
      </ol>
      {!hideCount && (
        <p className="cph-steps__count">
          Step {current + 1} of {steps.length}
        </p>
      )}
    </nav>
  );
}
