import { CheckCircle2, Loader, RefreshCw } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "react-aria-components";

import { CphBadge, type CphBadgeTone } from "../Badge/Badge";

export type CphProcessingStatus = "pending" | "available" | "failed";

export interface CphProcessingBadgeProps {
  /** Current document processing status. */
  status: CphProcessingStatus;
  /** Document identifier or short label rendered inside the chip. */
  label: ReactNode;
  /** Error detail rendered in the failed state; falls back to `label`. */
  message?: ReactNode;
  /** Retry handler; renders a retry control only while the status is `failed`. */
  onRetry?: () => void;
  className?: string;
}

const STATUS_TONE: Record<CphProcessingStatus, CphBadgeTone> = {
  pending: "neutral",
  available: "sage",
  failed: "error",
};

const RETRY_CLASSES =
  "inline-flex cursor-pointer items-center gap-cph-1 border-0 bg-transparent p-0 text-inherit uppercase transition-colors duration-cph-sm ease-cph-out hover:text-cph-error-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cph-accent";

/**
 * A compact status chip for document processing states.
 *
 * - `pending` renders a spinner plus label.
 * - `available` renders a success-tone chip.
 * - `failed` renders an alert-toned chip; pass `onRetry` to surface a retry
 *   control that fires the processing retry for the failed document.
 */
export function CphProcessingBadge({
  status,
  label,
  message,
  onRetry,
  className = "",
}: Readonly<CphProcessingBadgeProps>) {
  const isFailed = status === "failed";
  const content = isFailed ? (message ?? label) : label;
  return (
    <CphBadge
      tone={STATUS_TONE[status]}
      data-status={status}
      className={`gap-cph-2 whitespace-nowrap ${className}`}
      role={isFailed ? "alert" : "status"}
      aria-live={isFailed ? "assertive" : "polite"}
    >
      {status === "pending" && (
        <span className="inline-flex items-center text-inherit" aria-hidden="true">
          <Loader size={12} className="cph-spin" />
        </span>
      )}
      {status === "available" && (
        <span className="inline-flex items-center text-inherit" aria-hidden="true">
          <CheckCircle2 size={12} />
        </span>
      )}
      <span className="overflow-hidden text-ellipsis">{content}</span>
      {isFailed && onRetry ? (
        <Button className={RETRY_CLASSES} onPress={onRetry} aria-label="Retry processing">
          <RefreshCw size={10} aria-hidden="true" />
          Retry
        </Button>
      ) : null}
    </CphBadge>
  );
}
