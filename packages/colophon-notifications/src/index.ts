// @nickrobison/colophon-notifications — public surface.

export {
  CphToaster,
  type CphToasterPosition,
  type CphToasterProps,
} from "./components/CphToaster/CphToaster";
export { CphToastBody, type CphToastBodyProps } from "./components/CphToaster/CphToastBody";
export {
  CphNotificationCenter,
  type CphNotificationCenterProps,
} from "./components/NotificationCenter/CphNotificationCenter";
export {
  DEFAULT_TOAST_DURATION,
  notify,
  type CphNotifyAction,
  type CphNotifyOptions,
  type CphToastBodyRenderer,
  type CphToastContent,
} from "./api/notify";
export {
  clearNotifications,
  getNotifications,
  getUnreadCount,
  markAllNotificationsRead,
  markNotificationRead,
  recordNotification,
  updateNotification,
  useCphNotifications,
  type CphNotification,
  type CphNotificationInput,
  type CphNotificationTone,
} from "./store/notificationStore";
