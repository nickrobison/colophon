import { durationFromMillis } from "@nickrobison/colophon";
import { toast } from "sonner";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { clearNotifications, getNotifications } from "../store/notificationStore";
import { notify, type CphToastBodyRenderer } from "./notify";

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
    expect(spy).toHaveBeenCalledWith("Hello", expect.objectContaining({ duration: 5000 }));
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
      "Job submitted",
      expect.objectContaining({
        id: "t9",
        duration: Infinity,
        action: expect.objectContaining({ label: "Undo" }),
      }),
    );
  });

  it("passes a numeric duration to the sonner toast", () => {
    const spy = vi.spyOn(toast, "success");
    notify.success("Hello", { duration: durationFromMillis(3000) });
    expect(spy).toHaveBeenCalledWith("Hello", expect.objectContaining({ duration: 3000 }));
  });

  it("treats duration zero as persistent instead of a zero-delay toast", () => {
    const spy = vi.spyOn(toast, "success");
    notify.success("Persistent", { duration: durationFromMillis(0) });
    expect(spy).toHaveBeenCalledWith("Persistent", expect.objectContaining({ duration: Infinity }));
  });

  it("passes a description to plain sonner toasts by default", () => {
    const spy = vi.spyOn(toast, "info");
    notify.info("Hello", { description: "World" });
    expect(spy).toHaveBeenCalledWith("Hello", expect.objectContaining({ description: "World" }));
    expect(spy.mock.calls[0]?.[1]?.className).toBeUndefined();
  });

  it("opts in to a custom toast body per toast", () => {
    const spy = vi.spyOn(toast, "error");
    const renderBody = vi.fn<CphToastBodyRenderer>(() => "custom-body");
    notify.error("Broken", {
      id: "t10",
      description: "Retry later",
      duration: durationFromMillis(3000),
      body: renderBody,
    });
    expect(renderBody).toHaveBeenCalledWith({
      tone: "error",
      title: "Broken",
      message: "Retry later",
      duration: durationFromMillis(3000),
    });
    expect(spy).toHaveBeenCalledWith(
      "custom-body",
      expect.objectContaining({
        id: "t10",
        duration: 3000,
        className: "cph-toast--meta",
      }),
    );
    expect(spy.mock.calls[0]?.[1]?.description).toBeUndefined();
  });

  it("omits the message from the body context when no description is supplied", () => {
    const renderBody = vi.fn<CphToastBodyRenderer>(() => "body");
    notify.warning("Notice", { body: renderBody });
    const context = renderBody.mock.calls[0]?.[0];
    expect(context).toEqual({
      tone: "warning",
      title: "Notice",
      duration: durationFromMillis(5000),
    });
    expect(context).not.toHaveProperty("message");
  });
});
