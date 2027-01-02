/** @packageDocumentation Core component computed-style contracts. */

import {
  boxOf,
  expectBoxWithin,
  expectStyle,
  expectStyleChange,
  expectStyleChanged,
  styleOf,
  stylesOf,
} from "@nickrobison/colophon-tools/playwright/css";
import { expect, test } from "playwright/test";

const STORY = (id: string) => `/iframe.html?id=${id}&viewMode=story`;

test.describe("Core style contracts", () => {
  test("density selection exposes distinct selected and hover states", async ({ page }) => {
    await page.goto(STORY("colophon-densityselection--default"));

    const relaxed = page.getByRole("radio", { name: "Relaxed density" });
    const compact = page.getByRole("radio", { name: "Compact density" });
    await expect(relaxed).toHaveAttribute("data-selected", "true");
    await expect(compact).not.toHaveAttribute("data-selected", "true");

    const properties = ["background-color", "color", "box-shadow"] as const;
    const selected = await stylesOf(relaxed, properties);
    const unselected = await stylesOf(compact, properties);
    expectStyleChange(unselected, selected);

    const hoverBefore = await styleOf(compact, "color");
    await compact.hover();
    const hoverAfter = await styleOf(compact, "color");
    expect(hoverAfter).not.toBe(hoverBefore);

    await compact.click();
    await expect(compact).toHaveAttribute("data-selected", "true");
    await expectStyleChanged(compact, unselected, properties);
  });

  test("selected nav item keeps its orange marker", async ({ page }) => {
    await page.goto(STORY("colophon-navigation-navmenu--default"));

    const selected = page.locator(".cph-nav__item[data-selected]").first();
    await expect(selected).toBeVisible();
    await expectStyle(selected, "content", /^""$/, "::before");
    await expectStyle(selected, "width", "2px", "::before");
    await expectStyle(selected, "height", "20px", "::before");
    expect(await styleOf(selected, "background-color", "::before")).not.toBe("rgba(0, 0, 0, 0)");
  });

  test("bottom nav distinguishes the selected item", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(STORY("colophon-navigation-bottomnav--default"));

    const selected = page.locator(".cph-bottom-nav__item[data-selected]").first();
    const unselected = page.locator(".cph-bottom-nav__item:not([data-selected])").first();
    await expect(selected).toBeVisible();

    const selectedColor = await styleOf(selected, "color");
    const unselectedColor = await styleOf(unselected, "color");
    expect(selectedColor).not.toBe(unselectedColor);
  });

  test("mobile topbar contains overflowing actions without page overflow", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto(STORY("colophon-navigation-topbar--overflow-actions"));
    const topbar = page.locator(".cph-topbar");
    const actions = page.locator(".cph-topbar__actions");
    const search = page.locator(".cph-search").first();
    await expect(topbar).toBeVisible();
    await expect(actions).toBeVisible();
    await expectStyle(actions, "padding-top", "4px");
    await expectStyle(actions, "padding-right", "4px");
    await expectBoxWithin(actions, topbar);
    expect((await boxOf(search)).width).toBeGreaterThanOrEqual(64);
    await expect
      .poll(() => actions.evaluate((element) => element.scrollWidth > element.clientWidth))
      .toBe(true);
    const metrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      viewport: window.innerWidth,
    }));
    expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.viewport);
  });

  test("utilities override component-layer defaults", async ({ page }) => {
    await page.goto(STORY("colophon-badge--neutral"));
    const badge = page.locator(".cph-badge").first();
    await badge.evaluate((element) => {
      element.classList.add("p-cph-4", "rounded-cph-md");
    });
    await expectStyle(badge, "padding-left", "16px");
    await expectStyle(badge, "border-radius", "8px");
  });

  test("alert dismiss and processing retry use the shared ease token", async ({ page }) => {
    await page.goto(STORY("colophon-alert--with-dismiss"));
    const dismiss = page.getByRole("button", { name: "Dismiss alert" });
    await expectStyle(dismiss, "transition-timing-function", "cubic-bezier(0.2, 0.7, 0.2, 1)");

    await page.goto(STORY("colophon-cphprocessingbadge--failed-with-retry"));
    const retry = page.getByRole("button", { name: "Retry processing" });
    await expectStyle(retry, "transition-timing-function", "cubic-bezier(0.2, 0.7, 0.2, 1)");
  });

  test("success status tokens read green in light and dark themes", async ({ page }) => {
    await page.goto(STORY("colophon-badge--sage"));
    const badge = page.locator(".cph-badge").first();
    await expectStyle(badge, "background-color", "rgb(229, 243, 233)");
    await expectStyle(badge, "color", "rgb(31, 107, 69)");

    // Consumers still on the legacy done utilities resolve to the same success role.
    const legacy = await badge.evaluate((element) => {
      const probe = document.createElement("span");
      probe.className = "bg-cph-done-soft text-cph-done";
      element.parentElement?.append(probe);
      const style = getComputedStyle(probe);
      const colors = { backgroundColor: style.backgroundColor, color: style.color };
      probe.remove();
      return colors;
    });
    expect(legacy).toEqual({
      backgroundColor: "rgb(229, 243, 233)",
      color: "rgb(31, 107, 69)",
    });

    await page.locator(".cph-root").evaluate((root) => {
      root.setAttribute("data-theme", "dark");
    });
    await expectStyle(badge, "background-color", "rgb(23, 51, 38)");
    await expectStyle(badge, "color", "rgb(125, 211, 160)");

    await page.goto(STORY("colophon-alert--sage"));
    const alert = page.getByRole("status").first();
    await expectStyle(alert, "background-color", "rgb(229, 243, 233)");
    await expectStyle(alert, "border-left-color", "rgb(31, 107, 69)");
  });

  test("orange fills use accessible Figma-hue terracotta", async ({ page }) => {
    await page.goto(STORY("colophon-button--primary"));
    const button = page.getByRole("button", { name: "New inquiry" });
    await expectStyle(button, "background-color", "rgb(197, 79, 32)");
    await expectStyle(button, "color", "rgb(255, 253, 250)");
    await button.hover();
    await expectStyle(button, "background-color", "rgb(165, 61, 24)");

    await page.goto(STORY("colophon-insightpanel--default"));
    const insight = page.getByRole("complementary", { name: "Insight panel" });
    await expectStyle(insight, "background-color", "rgb(197, 79, 32)");
    await expectStyle(insight, "color", "rgb(255, 253, 250)");

    await page.locator(".cph-root").evaluate((root) => {
      root.setAttribute("data-theme", "dark");
    });
    await expectStyle(insight, "background-color", "rgb(234, 110, 54)");
    await expectStyle(insight, "color", "rgb(44, 42, 37)");

    await page.goto(STORY("colophon-navigation-sidebar--default"));
    const avatar = page.locator(".cph-profile__avatar").first();
    await expectStyle(avatar, "background-color", "rgb(197, 79, 32)");
    await expectStyle(avatar, "color", "rgb(255, 253, 250)");

    await page.goto(STORY("colophon-button--primary"));
    const darkButton = page.getByRole("button", { name: "New inquiry" });
    await page.locator(".cph-root").evaluate((root) => {
      root.setAttribute("data-theme", "dark");
    });
    await expectStyle(darkButton, "background-color", "rgb(234, 110, 54)");
    await expectStyle(darkButton, "color", "rgb(44, 42, 37)");
    await darkButton.hover();
    await expectStyle(darkButton, "background-color", "rgb(240, 120, 69)");
  });

  test("density modes adjust layout through CSS tokens", async ({ page }) => {
    await page.goto(STORY("colophon-signaltile--default"));
    const signalTop = page.locator(".cph-signal__top");
    await page.locator(".cph-root").evaluate((root) => {
      root.setAttribute("data-density", "compact");
    });
    await expectStyle(signalTop, "justify-content", /flex-end|flow-end/);

    await page.goto(STORY("colophon-topiclist--default"));
    const firstRow = page.locator(".cph-topic-list__row").first();
    const columnsBefore = await styleOf(firstRow, "grid-template-columns");
    expect(columnsBefore.split(" ")).toHaveLength(3);
    await page.locator(".cph-root").evaluate((root) => {
      root.setAttribute("data-density", "dense");
    });
    const columnsAfter = await styleOf(firstRow, "grid-template-columns");
    expect(columnsAfter.split(" ")).toHaveLength(2);
    await page.locator(".cph-topic-list").evaluate((list) => {
      const nested = document.createElement("div");
      nested.className = "cph-root";
      nested.dataset.density = "comfortable";
      list.parentNode?.insertBefore(nested, list);
      nested.appendChild(list);
    });
    expect((await styleOf(firstRow, "grid-template-columns")).split(" ")).toHaveLength(3);

    await page.goto(STORY("colophon-inquirycard--default"));
    const heading = page.locator(".cph-card__heading").first();
    const minHeightBefore = await styleOf(heading, "min-height");
    await page.locator(".cph-root").evaluate((root) => {
      root.setAttribute("data-density", "compact");
    });
    const minHeightAfter = await styleOf(heading, "min-height");
    expect(minHeightAfter).not.toBe(minHeightBefore);
  });

  test("badge and alert recipes keep their component-layer styling", async ({ page }) => {
    await page.goto(STORY("colophon-badge--neutral"));
    const badge = page.locator(".cph-badge").first();
    await expect(badge).toBeVisible();
    await expectStyle(badge, "border-radius", "32px");
    await expectStyle(badge, "font-family", /IBM Plex Mono/);
    await expectStyle(badge, "padding-left", "7.68px");

    await page.goto(STORY("colophon-alert--neutral"));
    const neutral = page.getByRole("status").first();
    const neutralBackground = await styleOf(neutral, "background-color");
    await expectStyle(neutral, "border-left-width", "3px");

    await page.goto(STORY("colophon-alert--orange"));
    const orange = page.getByRole("status").first();
    const orangeBackground = await styleOf(orange, "background-color");
    expect(orangeBackground).not.toBe(neutralBackground);
  });
});
