/** @packageDocumentation Playwright smoke test for the chart chrome. */

import { expect, test } from "@playwright/test";

const frameStory = "/iframe.html?id=components-charts-cphchartframe--default&viewMode=story";
const legendStory = "/iframe.html?id=components-charts-cphchartlegend--default&viewMode=story";
const emptyStory = "/iframe.html?id=components-charts-cphchartempty--line&viewMode=story";
const skeletonStory = "/iframe.html?id=components-charts-cphchartskeleton--line&viewMode=story";

test.describe("Chart chrome", () => {
  test("frame renders its heading and plot slot", async ({ page }) => {
    await page.goto(frameStory);

    await expect(page.getByRole("heading", { name: "Sources indexed" })).toBeVisible();
    await expect(page.getByText("A / Time series")).toBeVisible();
  });

  test("legend toggles a series off and on", async ({ page }) => {
    await page.goto(legendStory);

    const sources = page.getByRole("button", { name: "Sources" });
    await expect(sources).toHaveAttribute("aria-pressed", "true");

    await sources.click();
    await expect(sources).toHaveAttribute("aria-pressed", "false");

    await sources.click();
    await expect(sources).toHaveAttribute("aria-pressed", "true");
  });

  test("empty state keeps its label and shape", async ({ page }) => {
    await page.goto(emptyStory);

    await expect(page.getByText("No sources indexed yet")).toBeVisible();
    await expect(page.locator(".cph-chart-empty__scaffold[data-shape='line']")).toBeVisible();
  });

  test("skeleton is decorative", async ({ page }) => {
    await page.goto(skeletonStory);

    await expect(page.locator(".cph-chart-skeleton__marks[data-shape='line']")).toBeVisible();
  });
});
