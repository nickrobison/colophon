/** @packageDocumentation Notification computed-style contracts. */

import {
  expectStyle,
  expectStyleChange,
  styleOf,
} from "@nickrobison/colophon-tools/playwright/css";
import { expect, test } from "playwright/test";

const STORY = (id: string) => `/iframe.html?id=${id}&viewMode=story`;

test.describe("Notifications style contracts", () => {
  test("toast tones change the edge rule and icon chip", async ({ page }) => {
    await page.goto(STORY("colophon-notifications-cphtoaster--default"));

    await page.getByRole("button", { name: "Success" }).click();
    const success = page.locator(".cph-toast--success").first();
    await expect(success).toBeVisible();
    await expectStyle(success, "border-left-width", "3px");
    await expectStyle(success, "border-left-color", "rgb(31, 107, 69)");
    await expectStyle(
      success.locator(".cph-toast__icon"),
      "background-color",
      "rgb(229, 243, 233)",
    );
    const successEdge = await styleOf(success, "border-left-color");
    const successIcon = await styleOf(success.locator(".cph-toast__icon"), "background-color");

    await page.getByRole("button", { name: "Error" }).click();
    const error = page.locator(".cph-toast--error").first();
    await expect(error).toBeVisible();
    const errorEdge = await styleOf(error, "border-left-color");
    const errorIcon = await styleOf(error.locator(".cph-toast__icon"), "background-color");

    expectStyleChange({ edge: successEdge }, { edge: errorEdge });
    expectStyleChange({ icon: successIcon }, { icon: errorIcon });
  });

  test("success notification marks use the success dot token", async ({ page }) => {
    await page.goto(STORY("colophon-notifications-notificationcentere2e--default"));
    await page.getByRole("button", { name: "Add success" }).click();
    await page.getByRole("button", { name: "Notifications, 1 unread" }).click();
    const mark = page.locator(".cph-notification-item--success .cph-notification-item__mark");
    await expect(mark).toBeVisible();
    await expectStyle(mark, "background-color", "rgb(31, 107, 69)");
    await expectStyle(mark, "border-color", "rgb(31, 107, 69)");
  });
});
