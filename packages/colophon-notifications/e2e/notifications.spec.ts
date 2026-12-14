import { test, expect } from "@playwright/test";

const STORY = (id: string) => `/iframe.html?id=${id}&viewMode=story`;

test.describe("Colophon Notifications E2E", () => {
  test("toast fires from the imperative notify API", async ({ page }) => {
    await page.goto(STORY("colophon-notifications-cphtoaster--default"));
    await page.getByRole("button", { name: "Success" }).click();
    await expect(page.getByText("Job submitted")).toBeVisible();
  });

  test("notification center records and lists notifications", async ({ page }) => {
    await page.goto(STORY("colophon-notifications-notificationcentere2e--default"));
    await page.getByRole("button", { name: "Add success" }).click();
    await page.getByRole("button", { name: "Notifications, 1 unread" }).click();
    await expect(page.getByRole("heading", { name: "Notifications" })).toBeVisible();
    await expect(
      page.locator("article.cph-notification-item").filter({ hasText: "E2E import complete" }),
    ).toBeVisible();
  });
});
