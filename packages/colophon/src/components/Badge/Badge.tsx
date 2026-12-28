import type { HTMLAttributes, ReactNode } from "react";

export type CphBadgeTone = "neutral" | "orange" | "sage" | "error";

export interface CphBadgeProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  children: ReactNode;
  tone?: CphBadgeTone;
  className?: string;
}

export function CphBadge({
  children,
  tone = "neutral",
  className = "",
  ...rest
}: Readonly<CphBadgeProps>) {
  return (
    <span {...rest} data-tone={tone} className={`cph-badge ${className}`.trim()}>
      {children}
    </span>
  );
}
