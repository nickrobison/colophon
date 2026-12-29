/** @packageDocumentation PDF computed-style contracts. */

import {
  expectStyle,
  expectStyleChange,
  styleOf,
  stylesOf,
} from "@nickrobison/colophon-tools/playwright/css";
import { expect, test } from "playwright/test";

const STORY = (id: string) => `/iframe.html?id=${id}&viewMode=story`;

test.describe("PDF style contracts", () => {
  test("compact toolbar controls share their geometry", async ({ page }) => {
    await page.goto(STORY("colophon-pdf-kepler--kepler"));

    const controls = [
      page.getByRole("button", { name: "Next page" }),
      page.getByRole("button", { name: "Zoom out" }),
      page.getByRole("button", { name: /Use (dark|light) theme/ }),
    ];
    await Promise.all(
      controls.flatMap((control) => [
        expect(control).toBeVisible(),
        expectStyle(control, "min-height", "32px"),
        expectStyle(control, "padding-left", "8px"),
        expectStyle(control, "padding-right", "8px"),
        expectStyle(control, "border-radius", "4px"),
      ]),
    );
  });

  test("compact toolbar controls react to hover and disabled state", async ({ page }) => {
    await page.goto(STORY("colophon-pdf-kepler--kepler"));

    const theme = page.getByRole("button", { name: /Use (dark|light) theme/ });
    const before = await styleOf(theme, "background-color");
    await theme.hover();
    await expect.poll(() => styleOf(theme, "background-color")).not.toBe(before);

    const previous = page.getByRole("button", { name: "Previous page" });
    await expect(previous).toHaveAttribute("data-disabled", "true");
    await expectStyle(previous, "color", "rgb(103, 99, 92)");
    await expectStyle(previous, "cursor", "not-allowed");
  });

  test("tool group uses checked state for visual selection", async ({ page }) => {
    await page.goto(STORY("colophon-pdf-kepler--kepler"));

    const read = page.getByRole("radio", { name: "Read" });
    const highlight = page.getByRole("radio", { name: "Highlight" });
    await expect(read).toHaveAttribute("aria-checked", "true");
    await expect(highlight).toHaveAttribute("aria-checked", "false");

    const properties = ["background-color", "color"] as const;
    const selected = await stylesOf(read, properties);
    const unselected = await stylesOf(highlight, properties);
    expectStyleChange(unselected, selected);

    await highlight.click();
    await expect(highlight).toHaveAttribute("aria-checked", "true");
    const nextSelected = await stylesOf(highlight, properties);
    expectStyleChange(unselected, nextSelected);
  });
});
