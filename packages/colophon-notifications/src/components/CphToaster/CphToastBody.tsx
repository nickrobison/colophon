import type { ReactElement, ReactNode } from "react";

import type { CphToastContent } from "../../api/notify";

export interface CphToastBodyProps extends CphToastContent {
  /** Show the tone/dismissal meta line. Defaults to true. */
  showMeta?: boolean;
  /** Show the auto-dismiss timer bar for timed toasts. Defaults to true. */
  showTimer?: boolean;
  /** Separator between the tone and the dismissal copy. Defaults to " · ". */
  metaSeparator?: string;
  /** Formats the dismissal copy for a duration. */
  formatDuration?: (duration: number) => string;
}

const PERSISTENT_DURATION = Number.POSITIVE_INFINITY;

function isPersistent(duration: number): boolean {
  return duration === PERSISTENT_DURATION || duration <= 0;
}

/** Human-readable dismissal copy for the meta line. */
function defaultDurationCopy(duration: number): string {
  if (isPersistent(duration)) return "Manual";
  if (duration >= 1000 && duration % 1000 === 0) return `Closes in ${duration / 1000}s`;
  return `Closes in ${duration}ms`;
}

/**
 * Toast body with tone/dismissal metadata, copy, and an auto-dismiss timer
 * bar. Pass it as the `body` renderer on `notify` calls to opt a toast in.
 */
export function CphToastBody({
  tone,
  title,
  message,
  duration,
  showMeta = true,
  showTimer = true,
  metaSeparator = " · ",
  formatDuration = defaultDurationCopy,
}: Readonly<CphToastBodyProps>): ReactElement {
  const persistent = isPersistent(duration);
  const content: ReactNode = (
    <>
      {showMeta && (
        <span className="cph-toast__meta">
          {tone}
          {metaSeparator}
          {formatDuration(duration)}
        </span>
      )}
      <span className="cph-toast__heading">{title}</span>
      {message !== undefined && <span className="cph-toast__message">{message}</span>}
      {showTimer && !persistent && (
        <span
          aria-hidden="true"
          className="cph-toast__timer"
          style={{ animationDuration: `${duration}ms` }}
        />
      )}
    </>
  );

  if (tone === "error") {
    return (
      <span className="cph-toast__body" role="alert" data-tone={tone}>
        {content}
      </span>
    );
  }

  return (
    <output className="cph-toast__body" data-tone={tone}>
      {content}
    </output>
  );
}
