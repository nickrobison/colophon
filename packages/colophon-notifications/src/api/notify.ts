import { durationFromMillis, isValidDuration, type CphDuration } from "@nickrobison/colophon";
import type { ReactNode } from "react";
import { toast, type ExternalToast } from "sonner";

import { recordNotification, type CphNotificationTone } from "../store/notificationStore";

export interface CphNotifyAction {
  label: string;
  onClick: (payload?: unknown) => void;
}

/** Default auto-dismiss delay for toasts without an explicit duration. */
export const DEFAULT_TOAST_DURATION = durationFromMillis(5_000);

/** Render context passed to a custom toast body renderer. */
export interface CphToastContent {
  tone: CphNotificationTone;
  title: string;
  message?: string;
  /** Auto-dismiss delay; `"manual"` means persistent. */
  duration: CphDuration | "manual";
}

/** Custom toast body renderer, e.g. `CphToastBody`, opted in per toast. */
export type CphToastBodyRenderer = (content: CphToastContent) => ReactNode;

export interface CphNotifyOptions {
  description?: string;
  action?: CphNotifyAction;
  id?: string;
  duration?: CphDuration | "manual";
  record?: boolean;
  /**
   * Opt in to a custom toast body (such as `CphToastBody`, which adds the
   * metadata line and auto-dismiss timer). Omit for the plain sonner toast.
   */
  body?: CphToastBodyRenderer;
}

type NotifyFn = (title: string, options?: CphNotifyOptions) => void;

interface ResolvedDuration {
  readonly sonnerMs: number;
  readonly content: CphDuration | "manual";
}

/** Resolves the sonner duration; manual and zero durations are persistent. */
function resolveDuration(duration: CphNotifyOptions["duration"]): ResolvedDuration {
  if (duration === "manual") {
    return { sonnerMs: Number.POSITIVE_INFINITY, content: "manual" };
  }
  if (duration === undefined) {
    return {
      sonnerMs: DEFAULT_TOAST_DURATION.toMillis(),
      content: DEFAULT_TOAST_DURATION,
    };
  }
  if (!isValidDuration(duration)) {
    throw new RangeError("Notification duration must be a valid Luxon Duration.");
  }
  if (duration.toMillis() <= 0) {
    return { sonnerMs: Number.POSITIVE_INFINITY, content: "manual" };
  }
  return { sonnerMs: duration.toMillis(), content: duration };
}

function emitNotify(tone: CphNotificationTone, title: string, options: CphNotifyOptions = {}) {
  if (options.record !== false) {
    recordNotification({
      ...(options.id !== undefined ? { id: options.id } : {}),
      tone,
      title,
      ...(options.description !== undefined ? { message: options.description } : {}),
    });
  }

  const resolved = resolveDuration(options.duration);
  const data: ExternalToast = { duration: resolved.sonnerMs };
  if (options.action !== undefined) {
    data.action = {
      label: options.action.label,
      onClick: options.action.onClick,
    };
  }
  if (options.id !== undefined) {
    data.id = options.id;
  }

  let content: ReactNode = title;
  if (options.body !== undefined) {
    content = options.body({
      tone,
      title,
      duration: resolved.content,
      ...(options.description === undefined ? {} : { message: options.description }),
    });
    data.className = "cph-toast--meta";
  } else if (options.description !== undefined) {
    data.description = options.description;
  }

  switch (tone) {
    case "success":
      toast.success(content, data);
      break;
    case "info":
      toast.info(content, data);
      break;
    case "warning":
      toast.warning(content, data);
      break;
    case "error":
      toast.error(content, data);
      break;
  }
}

function createNotify(tone: CphNotificationTone): NotifyFn {
  return (title: string, options?: CphNotifyOptions) => {
    emitNotify(tone, title, options ?? {});
  };
}

export const notify = {
  success: createNotify("success"),
  info: createNotify("info"),
  warning: createNotify("warning"),
  error: createNotify("error"),
  dismiss: (id?: string) => {
    if (id !== undefined) {
      toast.dismiss(id);
    } else {
      toast.dismiss();
    }
  },
  dismissAll: () => {
    toast.dismiss();
  },
};
