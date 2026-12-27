import type { HTMLAttributes, ReactNode } from "react";

export type CphBadgeTone = "neutral" | "orange" | "sage" | "error";

export interface CphBadgeProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  children: ReactNode;
  tone?: CphBadgeTone;
  className?: string;
}

const TONE_CLASSES: Record<CphBadgeTone, string> = {
  neutral: "bg-cph-paper-deep text-cph-ink-soft",
  orange: "bg-cph-accent-soft text-cph-accent-dark",
  sage: "bg-cph-done-soft text-cph-done",
  error: "bg-cph-error-soft text-cph-error",
};

const BASE_CLASSES =
  "inline-flex items-center rounded-full px-[0.48rem] py-[0.28rem] font-cph-mono text-[0.52rem] leading-none tracking-[0.04em]";

export function CphBadge({
  children,
  tone = "neutral",
  className = "",
  ...rest
}: Readonly<CphBadgeProps>) {
  return (
    <span
      {...rest}
      data-tone={tone}
      className={`${BASE_CLASSES} ${TONE_CLASSES[tone]} ${className}`.trim()}
    >
      {children}
    </span>
  );
}
