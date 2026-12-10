import { toast, type ExternalToast } from "sonner";

import { recordNotification, type CphNotificationTone } from "../store/notificationStore";

export interface CphNotifyAction {
  label: string;
  onClick: (payload?: unknown) => void;
}

export interface CphNotifyOptions {
  description?: string;
  action?: CphNotifyAction;
  id?: string;
  duration?: number | "manual";
  record?: boolean;
}

type NotifyFn = (title: string, options?: CphNotifyOptions) => void;

function emitNotify(tone: CphNotificationTone, title: string, options: CphNotifyOptions = {}) {
  if (options.record !== false) {
    recordNotification({
      ...(options.id !== undefined ? { id: options.id } : {}),
      tone,
      title,
      ...(options.description !== undefined ? { message: options.description } : {}),
    });
  }

  const data: ExternalToast = {};
  if (options.duration !== undefined) {
    data.duration = options.duration === "manual" ? Infinity : options.duration;
  } else {
    data.duration = 5000;
  }
  if (options.description !== undefined) {
    data.description = options.description;
  }
  if (options.action !== undefined) {
    data.action = {
      label: options.action.label,
      onClick: options.action.onClick,
    };
  }
  if (options.id !== undefined) {
    data.id = options.id;
  }

  switch (tone) {
    case "success":
      toast.success(title, data);
      break;
    case "info":
      toast.info(title, data);
      break;
    case "warning":
      toast.warning(title, data);
      break;
    case "error":
      toast.error(title, data);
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
