import { Check, Info, TriangleAlert, X, XCircle } from "lucide-react";
import { Toaster } from "sonner";

export type CphToasterPosition =
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right"
  | "top-center"
  | "bottom-center";

export interface CphToasterProps {
  /** Toast edge. Defaults to `"top-right"`. */
  position?: CphToasterPosition;
  /** Default toast duration in ms. Defaults to `5000`. */
  duration?: number;
  /** Show a close button on every toast. Defaults to `true`. */
  closeButton?: boolean;
}

/**
 * Colophon headless Toaster. Sonner owns stacking (capped at four), timers,
 * swipe, and ARIA; `unstyled` plus `classNames` wires the `.cph-toast*`
 * classes from the package stylesheet.
 */
export function CphToaster({
  position = "top-right",
  duration = 5000,
  closeButton = true,
}: Readonly<CphToasterProps>) {
  return (
    <Toaster
      position={position}
      duration={duration}
      closeButton={closeButton}
      visibleToasts={4}
      icons={{
        success: <Check size={16} aria-hidden />,
        info: <Info size={16} aria-hidden />,
        warning: <TriangleAlert size={16} aria-hidden />,
        error: <XCircle size={16} aria-hidden />,
        close: <X size={16} aria-hidden />,
      }}
      toastOptions={{
        unstyled: true,
        closeButtonAriaLabel: "Dismiss toast",
        classNames: {
          toast: "cph-toast",
          title: "cph-toast__title",
          description: "cph-toast__description",
          actionButton: "cph-toast__action",
          closeButton: "cph-toast__close",
          icon: "cph-toast__icon",
          content: "cph-toast__content",
          success: "cph-toast--success",
          info: "cph-toast--info",
          warning: "cph-toast--warning",
          error: "cph-toast--error",
        },
      }}
    />
  );
}
