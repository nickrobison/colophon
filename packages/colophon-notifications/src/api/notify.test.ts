import { toast } from "sonner";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { clearNotifications, getNotifications } from "../store/notificationStore";
import { notify } from "./notify";

describe("notify", () => {
  beforeEach(() => {
    clearNotifications();
    vi.restoreAllMocks();
  });

  it("records a success notification", () => {
    notify.success("Job submitted", { id: "t1" });
    expect(getNotifications().find((item) => item.id === "t1")).toMatchObject({
      id: "t1",
      tone: "success",
      title: "Job submitted",
    });
  });

  it("updates an existing id instead of duplicating", () => {
    notify.warning("W", { id: "t1" });
    expect(getNotifications().find((item) => item.id === "t1")?.title).toBe("W");
  });

  it("does not record when record is false", () => {
    notify.info("No record", { id: "t2", record: false });
    expect(getNotifications().some((item) => item.id === "t2")).toBe(false);
  });

  it("defaults the toast duration to 5000ms", () => {
    const spy = vi.spyOn(toast, "info");
    notify.info("Hello");
    expect(spy).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ duration: 5000 }),
    );
  });

  it("dismisses toasts by id or all", () => {
    const dismissSpy = vi.spyOn(toast, "dismiss");
    notify.dismiss("t1");
    notify.dismiss();
    notify.dismissAll();
    expect(dismissSpy).toHaveBeenCalledWith("t1");
    expect(dismissSpy).toHaveBeenCalledWith();
  });

  it("passes action and manual duration to the sonner toast", () => {
    const spy = vi.spyOn(toast, "success");
    notify.success("Job submitted", {
      id: "t9",
      duration: "manual",
      action: { label: "Undo", onClick: () => {} },
    });
    expect(spy).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        id: "t9",
        duration: Infinity,
        action: expect.objectContaining({ label: "Undo" }),
      }),
    );
  });

  it("passes a numeric duration to the sonner toast", () => {
    const spy = vi.spyOn(toast, "success");
    notify.success("Hello", { duration: 3000 });
    expect(spy).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ duration: 3000 }),
    );
  });

  it("passes a description to the custom toast body", () => {
    const spy = vi.spyOn(toast, "info");
    notify.info("Hello", { description: "World" });
    const element = spy.mock.calls[0]?.[0] as { props?: { message?: string } };
    expect(element.props?.message).toBe("World");
  });
});
