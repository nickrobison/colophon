import type { ReactElement, ReactNode } from "react";

import type { CphNotificationTone } from "../../store/notificationStore";

export interface CphToastBodyProps {
  tone: CphNotificationTone;
  title: ReactNode;
  message?: string;
  /** Auto-dismiss delay in ms; `Infinity` means manual dismissal. */
  duration: number;
}

function durationCopy(duration: number): string {
  if (duration === Number.POSITIVE_INFINITY) {
    return "Manual";
  }
  if (duration % 1000 === 0) {
    return `Closes in ${duration / 1000}s`;
  }
  return `Closes in ${duration}ms`;
}

/** Toast body with tone/dismissal metadata, copy, and an auto-dismiss timer bar. */
export function CphToastBody({
  tone,
  title,
  message,
  duration,
}: Readonly<CphToastBodyProps>): ReactElement {
  const isManual = duration === Number.POSITIVE_INFINITY;
  return (
    <span className="cph-toast__body" role={tone === "error" ? "alert" : "status"} data-tone={tone}>
      <span className="cph-toast__meta">
        {tone} · {durationCopy(duration)}
      </span>
      <span className="cph-toast__heading">{title}</span>
      {message !== undefined && <span className="cph-toast__message">{message}</span>}
      {!isManual && (
        <span
          aria-hidden="true"
          className="cph-toast__timer"
          style={{ animationDuration: `${duration}ms` }}
        />
      )}
    </span>
  );
}
