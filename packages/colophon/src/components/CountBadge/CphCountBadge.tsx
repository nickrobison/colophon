import type { ReactNode } from "react";

export interface CphCountBadgeProps {
  /**
   * Number of unread items. Omit or pass `0` to hide the badge.
   * Counts above `99` display as `99+`.
   */
  count?: number;
  /** Trigger content, typically an icon or button. */
  children?: ReactNode;
  className?: string;
}

/** Trigger wrapper that overlays the item count when `count` is positive. */
export function CphCountBadge({ count, children, className = "" }: Readonly<CphCountBadgeProps>) {
  // Stryker disable next-line ConditionalExpression
  const hasCount = count !== undefined && count > 0;
  return (
    <span className={`cph-count-badge ${className}`.trim()}>
      {children}
      {hasCount ? (
        <span className="cph-count-badge__value" aria-hidden="true">
          {(count as number) > 99 ? "99+" : count}
        </span>
      ) : null}
    </span>
  );
}
