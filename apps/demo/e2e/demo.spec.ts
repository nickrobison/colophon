import {
  boxOf,
  expectBoxWithin,
  expectStyle,
  expectStyleChange,
  stylesOf,
} from "@nickrobison/colophon-tools/playwright/css";
import { expect, test } from "@playwright/test";

test("density preference persists across reload", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("radio", { name: "Compact density" }).click();
  const root = page.locator(".cph-root");
  await expect(root).toHaveAttribute("data-density", "compact");
  await page.reload();
  await expect(root).toHaveAttribute("data-density", "compact");
});

test("graph annotation stays anchored inside its wrapper", async ({ page }) => {
  await page.goto("/");
  const wrapper = page.getByTestId("graph-wrap");
  const annotation = page.getByTestId("graph-annotation");
  await expect(wrapper).toBeVisible();
  await expect(annotation).toBeVisible();
  await expectBoxWithin(annotation, wrapper);
});

test("mobile New inquiry button keeps its accessible name", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await expect(page.getByRole("button", { name: "New inquiry" })).toBeVisible();
});

for (const width of [375, 320]) {
  test(`mobile topbar fits without horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await page.goto("/");
    const topbar = page.locator(".cph-topbar");
    const newInquiry = page.getByRole("button", { name: "New inquiry" });
    await expect(topbar).toBeVisible();
    await expect(newInquiry).toBeVisible();
    await expectBoxWithin(newInquiry, topbar);
    expect((await boxOf(page.locator(".cph-topbar > .cph-search"))).width).toBeGreaterThanOrEqual(
      80,
    );
    const metrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      viewport: window.innerWidth,
    }));
    expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.viewport);
  });
}

test("mobile graph wrapper uses a thin scrollbar", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const wrapper = page.getByTestId("graph-wrap");
  await expect(wrapper).toBeVisible();
  await expectStyle(wrapper, "scrollbar-width", "thin");
});

test("package utilities do not override consumer responsive utilities", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 800 });
  await page.goto("/");
  await page.locator(".cph-root").evaluate((root) => {
    const probe = document.createElement("div");
    probe.dataset.testid = "utility-layer-probe";
    probe.className = "flex max-[900px]:hidden";
    root.append(probe);
  });
  const probe = page.getByTestId("utility-layer-probe");
  await expectStyle(probe, "display", "none");
  await page.setViewportSize({ width: 1000, height: 800 });
  await expectStyle(probe, "display", "flex");
});

test("orange surfaces use the accessible Figma-hue terracotta fill", async ({ page }) => {
  await page.goto("/");
  const primary = page.getByRole("button", { name: "New inquiry" });
  const insight = page.getByRole("complementary", { name: "Insight panel" });
  const avatar = page.locator(".cph-profile__avatar");
  await expectStyle(primary, "background-color", "rgb(197, 79, 32)");
  await expectStyle(insight, "background-color", "rgb(197, 79, 32)");
  await expectStyle(insight, "color", "rgb(255, 253, 250)");
  await expectStyle(avatar, "background-color", "rgb(197, 79, 32)");

  await page.locator(".cph-root").evaluate((root) => {
    root.setAttribute("data-theme", "dark");
  });
  await expectStyle(primary, "background-color", "rgb(234, 110, 54)");
  await expectStyle(primary, "color", "rgb(44, 42, 37)");
  await expectStyle(insight, "background-color", "rgb(234, 110, 54)");
  await expectStyle(insight, "color", "rgb(44, 42, 37)");
});

test("density modes change information density", async ({ page }) => {
  await page.goto("/");
  const summary = page.getByRole("region", { name: "Dashboard summary" });
  const insight = page.getByRole("complementary", { name: "Insight panel" });
  const description = page.locator(".cph-page-heading__description");
  await expect(insight).toBeVisible();
  await expect(summary).toHaveCount(0);
  await expect(description).toBeVisible();

  await page.getByRole("radio", { name: "Compact density" }).click();
  await expect(summary).toBeVisible();
  await expect(insight).toHaveCount(0);
  await expect(page.getByTestId("graph-annotation")).toHaveCount(0);
  await expect(description).toHaveCount(0);

  await page.getByRole("radio", { name: "Dense density" }).click();
  await expect(summary).toBeVisible();
  await expect(page.getByTestId("graph-wrap")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Dominant fields" })).toHaveCount(0);
  await expect(page.getByRole("grid", { name: "Inquiries" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Cards view" })).toBeVisible();
});

test("dense inquiry table scrolls inside a mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/?density=dense");
  await expect(page.getByRole("grid", { name: "Inquiries" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Cards view" })).toBeVisible();
  const wrapper = page.locator(".cph-inquiry-table-wrap");
  await expect(wrapper).toBeVisible();
  const metrics = await wrapper.evaluate((element) => ({
    overflowX: getComputedStyle(element).overflowX,
    scrollWidth: element.scrollWidth,
    clientWidth: element.clientWidth,
  }));
  expect(metrics.overflowX).toBe("auto");
  expect(metrics.scrollWidth).toBeGreaterThan(metrics.clientWidth);
  const pageMetrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    viewport: window.innerWidth,
  }));
  expect(pageMetrics.scrollWidth).toBeLessThanOrEqual(pageMetrics.viewport);
});

test("density selection is visibly styled", async ({ page }) => {
  await page.goto("/");

  const relaxed = page.getByRole("radio", { name: "Relaxed density" });
  const compact = page.getByRole("radio", { name: "Compact density" });
  await expect(relaxed).toHaveAttribute("data-selected", "true");
  const properties = ["background-color", "color", "box-shadow"] as const;
  const selected = await stylesOf(relaxed, properties);
  const unselected = await stylesOf(compact, properties);
  expectStyleChange(unselected, selected);
});

test("table density preference persists across reload", async ({ page }) => {
  await page.goto("/#tables");
  await page.getByText("Dense", { exact: true }).click();
  const stored = await page.evaluate(() => {
    const raw = window.localStorage.getItem("colophon.preferences");
    return raw ? (JSON.parse(raw) as Record<string, unknown>) : null;
  });
  expect(stored?.table).toEqual({ density: "dense" });
  await page.reload();
  const storedAfter = await page.evaluate(() => {
    const raw = window.localStorage.getItem("colophon.preferences");
    return raw ? (JSON.parse(raw) as Record<string, unknown>) : null;
  });
  expect(storedAfter?.table).toEqual({ density: "dense" });
});
