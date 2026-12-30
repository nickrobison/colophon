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
});
