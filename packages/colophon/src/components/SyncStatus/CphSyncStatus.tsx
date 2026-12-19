import type { ReactElement, ReactNode } from "react";

export type CphSyncStatusTone = "neutral" | "positive" | "warning" | "error";

export interface CphSyncStatusProps {
  /** Status text, e.g. "Index synced 4m ago". */
  children: ReactNode;
  /** Dot tone; defaults to "neutral". */
  tone?: CphSyncStatusTone;
  /** Polite live-region semantics (default) or off for static copy. */
  live?: "polite" | "off";
  className?: string;
}

/** Quiet sync/status indicator for a topbar or toolbar. */
export function CphSyncStatus({
  children,
  tone = "neutral",
  live = "polite",
  className = "",
}: Readonly<CphSyncStatusProps>): ReactElement {
  const isLive = live === "polite";
  return (
    <span
      className={["cph-sync-status", `cph-sync-status--${tone}`, className]
        .filter(Boolean)
        .join(" ")}
      {...(isLive ? { role: "status", "aria-live": "polite" as const } : {})}
    >
      <i aria-hidden="true" className="cph-sync-status__dot" />
      <span className="cph-sync-status__label">{children}</span>
    </span>
  );
}
