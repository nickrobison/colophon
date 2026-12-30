/** @packageDocumentation Playwright style and a11y assertions. */

import {
  boxOf,
  expectStyle,
  expectStyleChange,
  styleOf,
} from "@nickrobison/colophon-tools/playwright/css";
import { expect, test } from "@playwright/test";

const dataTableStory = "/iframe.html?id=components-table-cphdatatablee2e--default&viewMode=story";
const summaryStory = "/iframe.html?id=components-table-cphtoolbare2e--summary&viewMode=story";
const emptyStory = "/iframe.html?id=components-table-cphtoolbare2e--empty&viewMode=story";
const skeletonStory = "/iframe.html?id=components-table-cphtoolbare2e--skeleton&viewMode=story";

const headerLeft = (element: Element) => window.getComputedStyle(element).left;

test.describe("Table styles", () => {
  test("density height", async ({ page }) => {
    await page.goto(dataTableStory);
    const table = page.locator("table.cph-table");
    await expect(table).toBeVisible();
    await expectStyle(table, "line-height", "19px");
    await expectStyle(page.locator(".cph-table-root"), "--cph-table-row-h", "44px");
    await expectStyle(page.locator("table.cph-table tbody td").first(), "padding-top", "12px");
  });

  test("theme colors", async ({ page }) => {
    await page.goto(dataTableStory);
    const root = page.locator(".cph-table-root");
    await expect(root).toBeVisible();
    await expectStyle(root, "background-color", "rgb(243, 240, 233)");
    await expectStyle(root, "color", "rgb(35, 35, 31)");
  });

  test("pin styling", async ({ page }) => {
    await page.goto(dataTableStory);
    const nameHeader = page.locator("[data-cph-table='header-cell']").filter({ hasText: "Name" });
    await nameHeader.getByRole("button", { name: "Pin column" }).click();
    const cell = page.locator(".cph-table__pinned").first();
    await expect(cell).toBeVisible();
    const position = await cell.evaluate((element) => window.getComputedStyle(element).position);
    expect(position).toBe("sticky");
  });

  test("pinned body cells inherit header offsets without stacking", async ({ page }) => {
    await page.goto(dataTableStory);
    const nameHeader = page.locator("[data-cph-table='header-cell']").filter({ hasText: "Name" });
    await nameHeader.getByRole("button", { name: "Pin column" }).click();
    const categoryHeader = page
      .locator("[data-cph-table='header-cell']")
      .filter({ hasText: "Category" });
    await categoryHeader.getByRole("button", { name: "Pin column" }).click();

    const nameBody = page.locator("[data-cph-table='cell']").filter({ hasText: "Alpha" }).first();
    const categoryBody = page
      .locator("[data-cph-table='cell']")
      .filter({ hasText: "Source" })
      .first();

    // Offsets propagate from headers to body cells via inline styles
    await expect(nameBody).toHaveAttribute("style", /left/);
    const nameHeaderLeft = await nameHeader.evaluate(headerLeft);
    const nameBodyLeft = await nameBody.evaluate(headerLeft);
    expect(nameBodyLeft).toBe(nameHeaderLeft);

    // The second pinned column stacks at its accumulated offset, not left: 0
    const categoryHeaderLeft = await categoryHeader.evaluate(headerLeft);
    const categoryBodyLeft = await categoryBody.evaluate(headerLeft);
    expect(categoryBodyLeft).toBe(categoryHeaderLeft);
    expect(categoryBodyLeft).not.toBe(nameBodyLeft);
  });

  test("summary rules", async ({ page }) => {
    await page.goto(summaryStory);
    const summary = page.locator("tfoot");
    await expect(summary).toBeVisible();
    await expectStyle(summary, "font-family", /IBM Plex Mono/);
    await expectStyle(summary, "font-weight", "700");
    await expectStyle(summary, "background-color", "rgb(250, 248, 243)");
    await expectStyle(summary, "border-top-width", "1px");
    await expectStyle(summary, "border-top-style", "solid");
    await expectStyle(summary, "border-top-color", "rgb(189, 181, 167)");
  });

  test("tabular nums", async ({ page }) => {
    await page.goto(dataTableStory);
    const cell = page.locator("td").filter({ hasText: "42" });
    await expect(cell).toBeVisible();
    const variant = await cell.evaluate(
      (element) => window.getComputedStyle(element).fontVariantNumeric,
    );
    expect(variant).toContain("tabular-nums");
  });

  test("table surface", async ({ page }) => {
    await page.goto(dataTableStory);
    const table = page.locator("table.cph-table");
    await expect(table).toBeVisible();
    const collapse = await table.evaluate(
      (element) => window.getComputedStyle(element).borderCollapse,
    );
    expect(collapse).toBe("separate");
  });

  test("focus state", async ({ page }) => {
    await page.goto(dataTableStory);
    const button = page.getByRole("button", { name: "Sort ascending" }).first();
    await button.focus();
    const display = await button.evaluate((element) => window.getComputedStyle(element).display);
    expect(display).toBe("inline-flex");
  });

  test("hover state", async ({ page }) => {
    await page.goto(dataTableStory);
    const row = page.locator("tr.cph-table__row").first();
    await row.hover();
    const cursor = await row.evaluate((element) => window.getComputedStyle(element).cursor);
    expect(cursor).toBe("pointer");
  });

  test("selected state", async ({ page }) => {
    await page.goto(dataTableStory);
    const nameHeader = page.locator("[data-cph-table='header-cell']").filter({ hasText: "Name" });
    await nameHeader.getByRole("button", { name: "Pin column" }).click();
    const row = page.locator("tr.cph-table__row").first();
    await row.getByRole("checkbox", { name: "Select Alpha" }).check();
    const cell = row.locator(".cph-table__pinned");
    const shadow = await cell.evaluate((element) => window.getComputedStyle(element).boxShadow);
    expect(shadow).toContain("inset");
  });

  test("empty state", async ({ page }) => {
    await page.goto(emptyStory);
    const empty = page.locator("[data-cph-table='empty-message']");
    await expect(empty).toBeVisible();
    await expectStyle(empty, "color", "rgb(99, 97, 88)");
    await expectStyle(empty, "font-family", /Newsreader/);
    await expectStyle(empty, "font-size", "18.4px");
  });

  test("skeleton pulse", async ({ page }) => {
    await page.goto(skeletonStory);
    const skeleton = page.locator("[data-cph-table='skeleton-bar']").first();
    await expect(skeleton).toBeVisible();
    const animation = await skeleton.evaluate(
      (element) => window.getComputedStyle(element).animation,
    );
    expect(animation).toContain("cph-table-pulse");
  });

  test("simple table selection column keeps its fixed width", async ({ page }) => {
    await page.goto(
      "/iframe.html?id=components-table-cphsimpletable--multiple-selection&viewMode=story",
    );
    const selectionCell = page.locator("td.cph-table__selection-cell").first();
    await expect(selectionCell).toBeVisible();
    // The 3rem column rule wins over auto layout (header checkbox sets the
    // min-content floor). Without it the selection cell grows to ~263px.
    const selectionBox = await boxOf(selectionCell);
    expect(selectionBox.width).toBeLessThan(80);
  });

  test("status chip keeps its table recipe over badge defaults", async ({ page }) => {
    await page.goto("/iframe.html?id=components-table-cphstatuschip--default&viewMode=story");
    const neutral = page.locator(".cph-badge.cph-table__chip").first();
    await expect(neutral).toBeVisible();
    await expectStyle(neutral, "border-radius", "4px");
    await expectStyle(neutral, "font-family", /Inter/);
    await expectStyle(neutral, "font-size", "12px");
    await expectStyle(neutral, "line-height", "17px");
    await expectStyle(neutral, "padding-left", "8px");
    await expectStyle(neutral, "padding-right", "8px");
    const neutralBg = await styleOf(neutral, "background-color");

    await page.goto("/iframe.html?id=components-table-cphstatuschip--orange&viewMode=story");
    const orange = page.locator(".cph-badge.cph-table__chip").first();
    await expect(orange).toBeVisible();
    const orangeBg = await styleOf(orange, "background-color");
    expectStyleChange({ backgroundColor: neutralBg }, { backgroundColor: orangeBg });
  });

  test("filter multiselect checkbox uses data-selected styling", async ({ page }) => {
    await page.goto(
      "/iframe.html?id=components-table-cphtablefiltermultiselect--with-selection&viewMode=story",
    );
    await page.getByRole("button", { name: "Status" }).click();
    const selectedOption = page
      .locator(".cph-table__filter-multi__option[data-selected]")
      .filter({ hasText: "Active" });
    const unselectedOption = page
      .locator(".cph-table__filter-multi__option:not([data-selected])")
      .filter({ hasText: "Pending" });
    await expect(selectedOption).toBeVisible();

    const selectedMark = selectedOption.locator(".cph-table__filter-multi__checkbox");
    const unselectedMark = unselectedOption.locator(".cph-table__filter-multi__checkbox");
    const selectedStyles = await selectedMark.evaluate((element) => {
      const style = getComputedStyle(element);
      return { backgroundColor: style.backgroundColor, borderColor: style.borderColor };
    });
    const unselectedStyles = await unselectedMark.evaluate((element) => {
      const style = getComputedStyle(element);
      return { backgroundColor: style.backgroundColor, borderColor: style.borderColor };
    });
    expectStyleChange(unselectedStyles, selectedStyles);
  });
});
