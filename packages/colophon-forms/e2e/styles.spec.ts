/** @packageDocumentation Forms computed-style contracts. */

import {
  expectStyle,
  expectStyleChange,
  expectStyleChanged,
  styleOf,
  stylesOf,
} from "@nickrobison/colophon-tools/playwright/css";
import { expect, test } from "playwright/test";

const STORY = (id: string) => `/iframe.html?id=${id}&viewMode=story`;

test.describe("Forms style contracts", () => {
  test("field control exposes rest, focus, and invalid states", async ({ page }) => {
    await page.goto(STORY("colophon-forms-cphfield--with-help"));
    const input = page.getByRole("textbox", { name: "Inquiry title" });
    await expectStyle(input, "min-height", "44px");
    await expectStyle(input, "font-family", /Inter/);
    await expectStyle(input, "border-top-width", "1px");

    const rest = await stylesOf(input, ["border-color", "background-color", "color"]);
    await input.focus();
    await expectStyle(input, "outline-width", "2px");
    await expectStyle(input, "outline-style", "solid");
    await expectStyleChanged(input, rest, ["border-color"]);

    await page.goto(STORY("colophon-forms-cphfield--validation"));
    const invalidInput = page.getByRole("textbox", { name: "Inquiry title" });
    await invalidInput.fill("ab");
    await invalidInput.evaluate((element) => element.blur());
    await expect(page.getByRole("alert")).toBeVisible();
    await expectStyle(invalidInput, "border-color", "rgb(180, 35, 24)");
    expect(await styleOf(invalidInput, "border-color")).not.toBe(rest["border-color"]);
  });

  test("disabled control reads disabled", async ({ page }) => {
    await page.goto(STORY("colophon-forms-cphnumberfield--disabled"));
    const input = page.locator("input").first();
    await expectStyle(input, "cursor", "not-allowed");
    await expectStyle(input, "background-color", "rgb(233, 228, 218)");
  });

  test("checkboxes use data-selected for the mark", async ({ page }) => {
    await page.goto(STORY("colophon-forms-cphcheckbox--with-error"));
    const unchecked = page.locator(".cph-choice__mark").first();
    const uncheckedStyles = await stylesOf(unchecked, ["background-color", "border-color"]);

    await page.goto(STORY("colophon-forms-cphcheckbox--checked"));
    const checked = page.locator(".cph-choice__mark").first();
    await expect(page.locator(".cph-choice").first()).toHaveAttribute("data-selected", "true");
    await expectStyleChanged(checked, uncheckedStyles);
  });

  test("tabs style the selected tab and move selection styles", async ({ page }) => {
    await page.goto(STORY("colophon-forms-cphtabs--default"));

    const single = page.getByRole("tab", { name: "Single file" });
    const bulk = page.getByRole("tab", { name: "Bulk directory" });
    await expect(single).toHaveAttribute("data-selected", "true");

    const properties = ["background-color", "color", "box-shadow"] as const;
    const selected = await stylesOf(single, properties);
    const unselected = await stylesOf(bulk, properties);
    expectStyleChange(unselected, selected);

    await bulk.click();
    await expect(bulk).toHaveAttribute("data-selected", "true");
    await expectStyleChanged(bulk, unselected, properties);
  });
});
