import { useSyncExternalStore } from "react";

/** Tones mirror the Figma notification designs; tokens map per tone. */
export type CphNotificationTone = "info" | "success" | "warning" | "error";

export interface CphNotification {
  id: string;
  tone: CphNotificationTone;
  title: string;
  message?: string;
  time: string;
  read: boolean;
}

export interface CphNotificationInput {
  id?: string;
  tone: CphNotificationTone;
  title: string;
  message?: string;
  time?: string;
  read?: boolean;
}

type Listener = () => void;

let state: CphNotification[] = [];
const listeners = new Set<Listener>();

let nextId = 1;

function emit() {
  listeners.forEach((listener) => {
    listener();
  });
}

function setState(next: CphNotification[]) {
  state = next;
  emit();
}

function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): CphNotification[] {
  return state;
}

/** Current notification history (for tests and imperative consumers). */
export function getNotifications(): CphNotification[] {
  return state;
}

/** React hook bound to the module-level notification store. */
export function useCphNotifications(): CphNotification[] {
  return useSyncExternalStore(subscribe, getSnapshot);
}

function upsert(next: CphNotification) {
  if (state.some((item) => item.id === next.id)) {
    setState(state.map((item) => (item.id === next.id ? next : item)));
  } else {
    setState([next, ...state]);
  }
}

/** Records a notification, or updates the existing one when `id` matches. */
export function recordNotification(input: CphNotificationInput): CphNotification {
  const existing = input.id !== undefined ? state.find((item) => item.id === input.id) : undefined;
  if (existing !== undefined) {
    const next: CphNotification = { ...existing, ...input, id: existing.id };
    upsert(next);
    return next;
  }
  const notification: CphNotification = {
    id: input.id ?? `n-${nextId++}`,
    tone: input.tone,
    title: input.title,
    time: input.time ?? "Now",
    read: input.read ?? false,
    ...(input.message !== undefined ? { message: input.message } : {}),
  };
  upsert(notification);
  return notification;
}

/** Updates an existing notification by id. */
export function updateNotification(
  id: string,
  patch: Partial<Omit<CphNotificationInput, "id" | "tone">>,
): CphNotification {
  const existing = state.find((item) => item.id === id);
  if (existing === undefined) {
    throw new Error(`Unknown notification id: ${id}`);
  }
  const next: CphNotification = { ...existing, ...patch, id: existing.id };
  upsert(next);
  return next;
}

/** Marks one notification as read. */
export function markNotificationRead(id: string) {
  updateNotification(id, { read: true });
}

/** Marks all notifications as read. */
export function markAllNotificationsRead() {
  setState(state.map((item) => ({ ...item, read: true })));
}

/** Clears the notification history. */
export function clearNotifications() {
  setState([]);
}

/** Unread count across the history. */
export function getUnreadCount(): number {
  return state.filter((item) => !item.read).length;
}
