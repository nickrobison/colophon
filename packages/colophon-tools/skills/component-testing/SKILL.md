---
name: component-testing
description: "Design and implement Colophon component tests at the correct level: Vitest logic and jsdom tests, Storybook stories and play/a11y, Playwright E2E and computed CSS. Use when adding or changing components, stories, hooks, CSS, or UI behavior, or fixing UI bugs."
sources:
  - ../../../../docs/testing-conventions.md
  - ../../../../docs/design-principles.md
  - ../../config/vitest.base.ts
  - ../../config/vitest.storybook.base.ts
  - ../../config/playwright.base.ts
  - ../../playwright/css.ts
metadata:
  type: skill
---

# Colophon Component Testing

Use this skill to design and implement tests that catch the bug at the cheapest
effective layer. Read `docs/testing-conventions.md` first; this skill turns that
guide into an implementation workflow.

## 1. Read before acting

1. Root and package `AGENTS.md`.
2. `docs/design-principles.md`.
3. `docs/testing-conventions.md`.
4. Existing component, stories, tests, hooks, CSS, helpers, and package scripts.

## 2. Inspect package reality

Do not assume every package has the same scripts. Check `package.json` before
choosing commands. In particular:

- `colophon-config` has Vitest and registry typechecks, but no Storybook or E2E.
- `colophon-tools` provides shared configs and has no package `test` script.
- The demo has no `test-storybook` script.
- Storybook tests run Firefox and WebKit; Playwright E2E configs run Firefox
  and WebKit, while demo E2E runs Chromium.

## 3. Choose the lowest effective layer

| Change                                                     | Level                          | Do not duplicate it at another level unless integration is the point |
| ---------------------------------------------------------- | ------------------------------ | -------------------------------------------------------------------- |
| Public types or exports                                    | Static checks                  | `tsc`, package lint, consumer typecheck                              |
| Pure logic                                                 | Vitest unit test               | No Storybook or Playwright                                           |
| Hook, state, or DOM behavior without layout/CSS            | Colocated Vitest/jsdom test    | No Playwright                                                        |
| Component state or user interaction                        | Storybook story with `play`    | No duplicate jsdom test for the same behavior                        |
| New visual state                                           | Storybook story                | Add Playwright only for CSS/geometry contracts                       |
| Compiled CSS, cascade, geometry, responsive layout, tokens | Playwright computed-style test | Do not use jsdom CSS tests for this                                  |
| Routes, persistence, multiple packages, assembled flow     | Playwright E2E                 | Do not retest isolated component behavior                            |
| Real touch, mobile Safari, or hardware                     | BrowserStack/manual review     | Do not claim emulation proves device behavior                        |

Prefer existing tests and helpers before writing new ones. A second copy of the
same logic or test setup is a defect.

## 4. Test design checklist

Before writing code, write a small matrix:

```text
Behavior or risk | Lowest layer | File or story | Assertion | Command
```

For each component, cover only applicable cases:

- Default and visually distinct variants.
- Disabled, loading, empty, and error states.
- Long content and narrow width.
- Keyboard operation and focus.
- Overlay focus-in, Escape, and focus return.
- Light and dark, density, and phone width only when relevant.
- One behavior per story or test.

Do not multiply every theme, density, and viewport together.

## 5. Storybook rules

Use the repository's existing CSF style:

```tsx
import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, within } from "storybook/test";

const meta: Meta<typeof Component> = {
  title: "Colophon/Component",
  component: Component,
};
export default meta;

export const KeyboardActivates: StoryObj<typeof Component> = {
  args: { children: "Save", onClick: fn() },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Save" });
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};
```

Rules:

- Find elements by role and accessible name, then label, then text.
- Use `data-testid` only when nothing user-facing exists.
- Drive with `userEvent`; wait with `findBy*` or retrying assertions.
- No fixed sleeps, live network, random values, or current time.
- Spy on callbacks with `fn()` and assert calls and non-calls.
- Always `await expect(...)`.
- Story `play` functions run in the Storybook iframe. Do not assume a story
  remains in its initial state after load.
- Playwright specs must target play-free stories, or explicitly account for
  play-driven mutation.

## 6. Vitest rules

- Use jsdom for component logic and DOM behavior that does not require compiled
  CSS or real layout.
- Import `describe`, `expect`, and `it` explicitly from `vitest`.
- Use Testing Library queries in user order: role, label, text.
- Use `userEvent` and retrying assertions.
- Mock modules and network boundaries; never use live services.
- Use `fn()` for callback assertions.
- Do not use Vitest jsdom tests to prove cascade, responsive geometry, or
  computed CSS.

## 7. Playwright rules

Use Playwright for real browser behavior, compiled CSS, cascade layers,
responsive geometry, and assembled flows:

```ts
import { expect, test } from "playwright/test";

const STORY = (id: string) => `/iframe.html?id=${id}&viewMode=story`;

test("selected state uses the expected token", async ({ page }) => {
  await page.goto(STORY("colophon-component--default"));
  const element = page.getByRole("button", { name: "Save" });
  await expect(element).toBeVisible();
  await expectStyle(element, "border-radius", "8px");
});
```

Rules:

- Target play-free stories for deterministic initial state.
- Use `@nickrobison/colophon-tools/playwright/css` helpers for computed style.
- Assert visible outcomes, not implementation details.
- Fail on unexpected page errors and unhandled rejections for flows.
- Do not add Playwright screenshot suites when Chromatic is available; none is
  configured here.

## 8. Accessibility, visual, and motion

- Keep `parameters.a11y.test = "error"` in package previews.
- Disable an a11y rule only for one story, with a comment and tracking issue.
- Add stories for loading, empty, error, disabled, long content, and narrow
  width states.
- For motion, test reduced motion with Playwright
  `emulateMedia({ reducedMotion: "reduce" })` when motion behavior changes.
- Do not approve visual baselines.

## 9. Bug-fix workflow

1. Reproduce the bug in a test at the lowest layer that can show it.
2. Confirm the test fails before the fix.
3. Fix the cause, not the test.
4. Run the affected package checks.
5. Add or update a story for any new visual state.

## 10. Commands

Inspect `package.json` first, then run the narrowest relevant command:

```sh
pnpm --filter @nickrobison/colophon exec vitest run src/components/Button/CphButton.test.tsx
pnpm --filter @nickrobison/colophon test
pnpm --filter @nickrobison/colophon test-storybook
pnpm --filter @nickrobison/colophon build-storybook
pnpm --filter @nickrobison/colophon-forms test:e2e
pnpm --filter @nickrobison/colophon-forms exec playwright test e2e/styles.spec.ts --project=firefox
pnpm run typecheck:consumer
pnpm run validate:skills
```

## 11. Failure handling

Stop and report instead of weakening quality:

- Do not skip or delete tests.
- Do not weaken assertions.
- Do not raise timeouts or retry counts.
- Do not disable a11y rules.
- Do not change CI path filters.
- Do not approve visual baselines.
- If a test fails and the cause is unclear, stop and report it.

## 12. Report

Report:

- Tests added or changed.
- Level chosen and why.
- Commands run and results.
- Checks not run and why.
- Human visual or accessibility review still required.
