import { X } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "react-aria-components";

/** Mirrors `CphBadgeTone` so alert tone and badge tone stay in lockstep. */
export type CphAlertTone = "neutral" | "sage" | "orange" | "error";

export type CphAlertVariant = "inline" | "banner";

const TONE_LABEL: Record<CphAlertTone, string> = {
  neutral: "Neutral alert",
  sage: "Success alert",
  orange: "Warning alert",
  error: "Error alert",
};

const TONE_CLASSES: Record<CphAlertTone, string> = {
  neutral: "border-l-cph-line-dark bg-cph-paper-deep",
  sage: "border-l-cph-success bg-cph-success-soft",
  orange: "border-l-cph-accent bg-cph-accent-soft",
  error: "border-l-cph-error bg-cph-error-soft",
};

const VARIANT_CLASSES: Record<CphAlertVariant, string> = {
  inline: "rounded-cph-sm border-y border-r border-l-[3px]",
  banner: "rounded-t-cph-md rounded-b-none border-t border-r border-l-[3px]",
};

const DISMISS_CLASSES =
  "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-cph-ink-faint transition-colors duration-cph-sm ease-cph-out data-[hovered]:text-cph-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cph-accent";

export interface CphAlertProps {
  /** Defaults to `"neutral"`. */
  tone?: CphAlertTone;
  /** Main content. */
  message?: ReactNode;
  /** Optional bold label rendered above the message. */
  header?: ReactNode;
  /** Optional start icon (decorative; callers typically pass a `lucide-react` icon). */
  icon?: ReactNode;
  /** Render a dismiss button. Pair with `onDismiss`; without a handler the button renders but does nothing — the parent is responsible for unmounting the alert. */
  dismiss?: boolean;
  /** Called when the dismiss button is pressed. */
  onDismiss?: () => void;
  /** `inline` (default) fills width; `banner` is a top-level strip. */
  variant?: CphAlertVariant;
  className?: string;
}

/**
 * An inline banner / status message.
 *
 * Tone drives both colour and semantics: `error` announces assertively via
 * `role="alert"`, every other tone is a polite `role="status"`. The dismiss
 * control is a React Aria `Button`, so keyboard and pointer interaction stay
 * consistent with the rest of the system.
 */
export function CphAlert({
  tone = "neutral",
  message,
  header,
  icon,
  dismiss,
  onDismiss,
  variant = "inline",
  className = "",
}: Readonly<CphAlertProps>) {
  const isError = tone === "error";
  return (
    <div
      data-tone={tone}
      data-variant={variant}
      className={`flex items-start gap-cph-3 border-cph-line p-cph-3 font-cph-mono text-[0.62rem] leading-normal tracking-[0.03em] text-cph-ink ${TONE_CLASSES[tone]} ${VARIANT_CLASSES[variant]} ${className}`.trim()}
      role={isError ? "alert" : "status"}
      aria-live={isError ? "assertive" : "polite"}
      {...(header ? {} : { "aria-label": TONE_LABEL[tone] })}
    >
      {icon && (
        <span className="inline-flex self-start" aria-hidden="true">
          {icon}
        </span>
      )}
      <div className="min-w-0 flex-1">
        {header && (
          <strong className="mb-[0.15rem] block font-semibold text-cph-ink">{header}</strong>
        )}
        {message && <span className="text-cph-ink-soft">{message}</span>}
      </div>
      {dismiss && (
        <Button
          aria-label="Dismiss alert"
          className={DISMISS_CLASSES}
          {...(onDismiss ? { onPress: onDismiss } : {})}
        >
          <X size={14} aria-hidden="true" />
        </Button>
      )}
    </div>
  );
}
