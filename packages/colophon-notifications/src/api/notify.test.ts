import { describe, expect, it } from "vitest";

import { getNotifications } from "../store/notificationStore";
import { notify } from "./notify";

describe("notify", () => {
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
});
