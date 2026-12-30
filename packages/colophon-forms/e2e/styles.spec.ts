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

  test("submit uses the accessible orange fill in both themes", async ({ page }) => {
    await page.goto(STORY("colophon-forms-cphformactions--clean"));
    const submit = page.locator(".cph-form__submit").first();
    await expectStyle(submit, "background-color", "rgb(197, 79, 32)");
    await expectStyle(submit, "color", "rgb(255, 253, 250)");

    await page.locator(".cph-root").evaluate((root) => {
      root.setAttribute("data-theme", "dark");
    });
    await expectStyle(submit, "background-color", "rgb(234, 110, 54)");
    await expectStyle(submit, "color", "rgb(44, 42, 37)");
  });

  test("saved indicator and completed step use the success role", async ({ page }) => {
    await page.goto(STORY("colophon-forms-cphsaveindicator--saved"));
    const saved = page.locator(".cph-save-indicator").first();
    await expect(saved).toBeVisible();
    await expectStyle(saved, "color", "rgb(31, 107, 69)");

    await page.goto(STORY("colophon-forms-cphstepindicator--mid-flow"));
    const completeMarker = page.locator(".cph-steps__item--complete .cph-steps__marker").first();
    const completeLabel = page.locator(".cph-steps__item--complete .cph-steps__label").first();
    await expect(completeMarker).toBeVisible();
    await expectStyle(completeMarker, "background-color", "rgb(31, 107, 69)");
    await expectStyle(completeMarker, "border-top-color", "rgb(31, 107, 69)");
    await expectStyle(completeLabel, "color", "rgb(31, 107, 69)");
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
