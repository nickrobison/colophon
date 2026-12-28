import { expect, type Locator } from "playwright/test";

const TOLERANCE_PX = 2;

/** Read one computed CSS property, optionally from a pseudo-element. */
export async function styleOf(
  locator: Locator,
  property: string,
  pseudo?: string,
): Promise<string> {
  return locator.evaluate(
    (element, args) =>
      getComputedStyle(element, args.pseudo).getPropertyValue(args.property).trim(),
    { property, pseudo: pseudo ?? null },
  );
}

/** Read several computed CSS properties in one browser round trip. */
export async function stylesOf(
  locator: Locator,
  properties: readonly string[],
  pseudo?: string,
): Promise<Record<string, string>> {
  return locator.evaluate(
    (element, args) => {
      const style = getComputedStyle(element, args.pseudo);
      return Object.fromEntries(
        args.properties.map((property) => [property, style.getPropertyValue(property).trim()]),
      );
    },
    { properties, pseudo: pseudo ?? null },
  );
}

/** Assert a computed property against a literal or pattern, polling through transitions. */
export async function expectStyle(
  locator: Locator,
  property: string,
  expected: string | RegExp,
  pseudo?: string,
): Promise<void> {
  if (expected instanceof RegExp) {
    await expect.poll(() => styleOf(locator, property, pseudo)).toMatch(expected);
  } else {
    await expect.poll(() => styleOf(locator, property, pseudo)).toBe(expected);
  }
}

/** Poll until at least one property differs from a captured before-state. */
export async function expectStyleChanged(
  locator: Locator,
  before: Record<string, string>,
  properties: readonly string[] = Object.keys(before),
  pseudo?: string,
): Promise<void> {
  await expect
    .poll(async () => {
      const after = await stylesOf(locator, properties, pseudo);
      return properties.some((property) => after[property] !== before[property]);
    })
    .toBe(true);
}

/** Assert that at least one computed property changes between two stable states. */
export function expectStyleChange(
  before: Record<string, string>,
  after: Record<string, string>,
  properties: readonly string[] = Object.keys(before),
): void {
  const changed = properties.filter((property) => before[property] !== after[property]);
  expect(
    changed.length,
    `Expected one of ${properties.join(", ")} to change: ${JSON.stringify({ before, after })}`,
  ).toBeGreaterThan(0);
}

/** Bounding box that throws a clear error when an element is absent or collapsed. */
export async function boxOf(locator: Locator) {
  const box = await locator.boundingBox();
  if (box === null) {
    throw new Error("Expected element to have a bounding box");
  }
  return box;
}

/** Assert a child box sits inside its parent box (within a small tolerance). */
export async function expectBoxWithin(child: Locator, parent: Locator): Promise<void> {
  const childBox = await boxOf(child);
  const parentBox = await boxOf(parent);
  expect(childBox.x).toBeGreaterThanOrEqual(parentBox.x - TOLERANCE_PX);
  expect(childBox.y).toBeGreaterThanOrEqual(parentBox.y - TOLERANCE_PX);
  expect(childBox.x + childBox.width).toBeLessThanOrEqual(
    parentBox.x + parentBox.width + TOLERANCE_PX,
  );
  expect(childBox.y + childBox.height).toBeLessThanOrEqual(
    parentBox.y + parentBox.height + TOLERANCE_PX,
  );
}
