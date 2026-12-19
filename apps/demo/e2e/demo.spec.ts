import { expect, test } from "@playwright/test";

test("density preference persists across reload", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("radio", { name: "Compact density" }).click();
  const root = page.locator(".cph-root");
  await expect(root).toHaveAttribute("data-density", "compact");
  await page.reload();
  await expect(root).toHaveAttribute("data-density", "compact");
});
