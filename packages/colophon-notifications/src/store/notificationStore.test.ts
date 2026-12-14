import { describe, expect, it } from "vitest";

import {
  clearNotifications,
  getNotifications,
  getUnreadCount,
  markAllNotificationsRead,
  markNotificationRead,
  recordNotification,
  updateNotification,
} from "./notificationStore";

describe("notificationStore", () => {
  it("records notifications and counts unread", () => {
    clearNotifications();
    recordNotification({ id: "a", tone: "info", title: "A" });
    recordNotification({ id: "b", tone: "error", title: "B", message: "bad" });
    expect(getNotifications()).toHaveLength(2);
    expect(getUnreadCount()).toBe(2);
  });

  it("updates an existing id instead of duplicating", () => {
    recordNotification({ id: "a", tone: "info", title: "A2" });
    const a = getNotifications().find((item) => item.id === "a");
    expect(a?.title).toBe("A2");
    expect(getNotifications()).toHaveLength(2);
  });

  it("marks a single notification read", () => {
    markNotificationRead("a");
    expect(getUnreadCount()).toBe(1);
    markAllNotificationsRead();
    expect(getUnreadCount()).toBe(0);
  });

  it("clears the history", () => {
    clearNotifications();
    expect(getNotifications()).toHaveLength(0);
  });

  it("preserves order when an existing notification is updated", () => {
    clearNotifications();
    recordNotification({ id: "a", tone: "info", title: "A" });
    recordNotification({ id: "b", tone: "info", title: "B" });
    recordNotification({ id: "c", tone: "info", title: "C" });
    recordNotification({ id: "b", tone: "info", title: "B2" });
    expect(getNotifications().map((item) => item.title)).toEqual(["C", "B2", "A"]);
  });

  it("updates an existing notification by id", () => {
    clearNotifications();
    recordNotification({ id: "a", tone: "info", title: "A" });
    const updated = updateNotification("a", { title: "A2", message: "changed" });
    expect(updated.title).toBe("A2");
    expect(getNotifications().find((item) => item.id === "a")?.message).toBe("changed");
  });

  it("keeps position when marking a single notification read", () => {
    clearNotifications();
    recordNotification({ id: "a", tone: "info", title: "A" });
    recordNotification({ id: "b", tone: "info", title: "B" });
    recordNotification({ id: "c", tone: "info", title: "C" });
    markNotificationRead("b");
    expect(getNotifications().map((item) => item.id)).toEqual(["c", "b", "a"]);
    expect(getNotifications().find((item) => item.id === "b")?.read).toBe(true);
  });

  it("throws when updating an unknown id", () => {
    expect(() => updateNotification("missing", { title: "Nope" })).toThrow(
      "Unknown notification id: missing",
    );
  });
});
