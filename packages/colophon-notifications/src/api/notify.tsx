import { toast, type ExternalToast } from "sonner";

import { CphToastBody } from "../components/CphToaster/CphToastBody";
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

  const duration =
    options.duration === undefined
      ? 5000
      : options.duration === "manual"
        ? Number.POSITIVE_INFINITY
        : options.duration;
  const data: ExternalToast = { duration };
  if (options.action !== undefined) {
    data.action = {
      label: options.action.label,
      onClick: options.action.onClick,
    };
  }
  if (options.id !== undefined) {
    data.id = options.id;
  }
  const body = (
    <CphToastBody
      tone={tone}
      title={title}
      {...(options.description === undefined ? {} : { message: options.description })}
      duration={duration}
    />
  );

  switch (tone) {
    case "success":
      toast.success(body, data);
      break;
    case "info":
      toast.info(body, data);
      break;
    case "warning":
      toast.warning(body, data);
      break;
    case "error":
      toast.error(body, data);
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
