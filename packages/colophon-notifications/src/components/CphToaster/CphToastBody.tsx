import type { CphDuration } from "@nickrobison/colophon";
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
  formatDuration?: (duration: CphDuration | "manual") => string;
}

function isPersistent(duration: CphDuration | "manual"): boolean {
  return duration === "manual" || duration.toMillis() <= 0;
}

/** Human-readable dismissal copy for the meta line. */
function defaultDurationCopy(duration: CphDuration | "manual"): string {
  if (isPersistent(duration)) return "Manual";
  const ms = duration === "manual" ? 0 : duration.toMillis();
  if (ms >= 1000 && ms % 1000 === 0) return `Closes in ${ms / 1000}s`;
  return `Closes in ${ms}ms`;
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
  const durationMs = duration === "manual" ? 0 : duration.toMillis();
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
          style={{ animationDuration: `${durationMs}ms` }}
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
