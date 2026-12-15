import { test, expect } from "@playwright/test";

const STORY = (id: string) => `/iframe.html?id=${id}&viewMode=story`;

test.describe("Colophon PDF E2E", () => {
  test("Kepler composition loads the fixture document", async ({ page }) => {
    await page.goto(STORY("colophon-pdf-kepler--kepler"));

    await expect(page.getByRole("heading", { name: "Kepler" })).toBeVisible();
    await expect(page.locator(".cph-pdf-save-state")).toHaveText("All changes saved.");
    await expect(page.getByRole("navigation", { name: "Page navigation" })).toBeVisible();
  });

  test("page navigation moves through the document", async ({ page }) => {
    await page.goto(STORY("colophon-pdf-kepler--kepler"));

    const indicator = page.locator(".cph-pdf-page-nav__indicator");
    await expect(indicator).toHaveText("Page 1 of 3");

    await page.getByRole("button", { name: "Next page" }).click();
    await expect(indicator).toHaveText("Page 2 of 3");

    await page.getByRole("button", { name: "Previous page" }).click();
    await expect(indicator).toHaveText("Page 1 of 3");
  });

  test("tool group switches between tools", async ({ page }) => {
    await page.goto(STORY("colophon-pdf-kepler--kepler"));

    const read = page.getByRole("radio", { name: "Read" });
    const highlight = page.getByRole("radio", { name: "Highlight" });
    await expect(read).toBeChecked();

    await highlight.click();
    await expect(highlight).toBeChecked();
    await expect(read).not.toBeChecked();

    await read.click();
    await expect(read).toBeChecked();
  });

  test("rotate controls cycle the view rotation readout", async ({ page }) => {
    await page.goto(STORY("colophon-pdf-kepler--kepler"));

    const readout = page.locator(".cph-pdf-rotate__degrees");
    await expect(readout).toHaveText("0°");

    await page.getByRole("button", { name: "Rotate clockwise" }).click();
    await expect(readout).toHaveText("90°");

    await page.keyboard.press("r");
    await expect(readout).toHaveText("180°");

    await page.keyboard.press("r");
    await expect(readout).toHaveText("270°");

    await page.keyboard.press("r");
    await expect(readout).toHaveText("0°");
  });

  test("fullscreen toggle is present in the Kepler composition", async ({ page }) => {
    await page.goto(STORY("colophon-pdf-kepler--kepler"));

    await expect(page.getByRole("button", { name: "Enter fullscreen" })).toBeVisible();
  });

  test("comments panel starts a thread from the composer", async ({ page }) => {
    await page.goto(STORY("colophon-pdf-kepler--kepler"));

    const draft = page.getByLabel("Add comment");
    await draft.fill("E2E note");
    await page.getByRole("button", { name: "Add comment" }).click();

    await expect(page.getByRole("button", { name: "E2E note" })).toBeVisible();
  });
});
