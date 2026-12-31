# Colophon Testing Conventions

Agent-facing guide for choosing, writing, running, and reporting tests in the
Colophon monorepo. Source order when documents disagree: verified repository
configuration wins for commands and current gates; the Confluence testing
strategy is the design source for proposed work; this file condenses both for
agents.

## 1. Principles

1. Test what the user can observe: visible text, roles, focus, callbacks, and
   computed behavior. Do not assert on internal state, class names, or DOM
   structure except where a documented CSS contract requires it.
2. Use the cheapest layer that can catch the bug: static checks before unit
   tests, component tests before E2E.
3. Stories are the spec. Each meaningful component state is a story; the same
   story drives documentation, behavior tests, accessibility checks, and visual
   review.
4. Real browsers for anything rendered: layout, focus, CSS, animation, and
   interaction behavior.
5. Deterministic or it does not gate. A flaky test is a defect to fix.
6. Humans approve appearance. Machines detect visual differences; a person
   decides whether they were intended.

## 2. Choose the test layer

| Question                                                                     | Layer                 | Tool                                                           |
| ---------------------------------------------------------------------------- | --------------------- | -------------------------------------------------------------- |
| Is the code well-formed and are public types usable?                         | Static                | TypeScript, oxlint, consumer typecheck, build                  |
| Is pure logic correct?                                                       | Unit                  | Vitest                                                         |
| Does a hook or component render and respond without layout/CSS requirements? | Component logic       | Vitest + jsdom + Testing Library                               |
| Does a component render and respond to the user in a real browser?           | Component             | Storybook story + `play`                                       |
| Are there detectable accessibility violations or keyboard failures?          | Accessibility         | Storybook a11y + `play`                                        |
| Did appearance or exact token values change?                                 | Visual / CSS contract | Chromatic when configured; Playwright computed style otherwise |
| Do critical multi-step flows work in an assembled app?                       | E2E                   | Playwright                                                     |
| Does it require real touch, mobile Safari, or hardware?                      | Compatibility         | BrowserStack when configured                                   |

Rules:

- No rendering involved: unit test.
- One component or composition, any state or interaction: Storybook story with
  `play`.
- Only appearance: a story reviewed by a human. No assertion needed unless a CSS
  contract is involved.
- Spans routes, persistence, or several packages: Playwright.
- Depends on real touch, mobile Safari, or hardware: BrowserStack or manual
  review. Do not pretend emulation is a real device.
- Bug fix: first add a test that fails for the bug at the lowest layer that
  reproduces it.

"Vite" is the build tool. Tests run through **Vitest**, which is Vite-based.

## 3. Current tooling reality

- `pnpm run test` runs `test:tools` and recursive Vitest only. It does not run
  Storybook or Playwright.
- Storybook tests use `@storybook/addon-vitest` in Firefox and WebKit through
  `packages/colophon-tools/config/vitest.storybook.base.ts`.
- Playwright E2E configs build and serve static Storybook, then run Firefox
  and WebKit. The demo E2E config serves Vite and runs Chromium.
- All five package Storybook previews set `parameters.a11y.test = "error"`.
- Playwright configs use two retries in CI and retain traces on failure.
- Chromatic and BrowserStack are not configured in this repository.
- The demo has no `test-storybook` script even though its Storybook config
  exists.
- `packages/colophon-tools` has no package `test` script; its helper tests run
  through `pnpm run test:tools`.

## 4. Commands

Run from the repository root unless noted.

Static:

```sh
pnpm run format:check
pnpm run lint
pnpm run test
pnpm run build
pnpm run typecheck:consumer
pnpm run validate:skills
```

Targeted Vitest:

```sh
pnpm --filter @nickrobison/colophon test
pnpm --filter @nickrobison/colophon exec vitest run src/components/Button/CphButton.test.tsx
```

Storybook:

```sh
pnpm --filter @nickrobison/colophon playwright:install
pnpm --filter @nickrobison/colophon test-storybook
pnpm --filter @nickrobison/colophon build-storybook
```

Playwright:

```sh
pnpm exec playwright install --with-deps chromium firefox webkit
pnpm --filter @nickrobison/colophon-forms test:e2e
pnpm --filter @nickrobison/colophon-forms exec playwright test e2e/styles.spec.ts --project=firefox
pnpm --filter @nickrobison/colophon-demo test:e2e
```

Config and consumer checks:

```sh
pnpm --filter @nickrobison/colophon-config typecheck:config-registry
pnpm run typecheck:consumer
node --test tools/consumer-typecheck/*.test.mjs
```

Intent validation:

```sh
pnpm run validate:skills
pnpm exec intent maintainer validate --check
```

Before reporting complete, report every command run, its result, and anything not
run. On this Gentoo host, WebKit may be unavailable locally; report that as a
CI-only check rather than claiming a local pass.

## 5. Required coverage

Per component:

| Cover                                        | When it applies                                            |
| -------------------------------------------- | ---------------------------------------------------------- |
| Default and each visually distinct variant   | Always                                                     |
| Disabled, loading, empty, error              | Component has the state                                    |
| Long content and narrow width                | Component holds text or data                               |
| Keyboard operation and focus                 | Anything interactive                                       |
| Focus moves in, Escape closes, focus returns | Overlays: dialog, menu, side panel                         |
| Light and dark                               | Always, through shared Chromatic modes or targeted stories |
| Density modes and phone width                | Layout depends on them                                     |

Do not multiply every theme, density, and viewport together. Use a shared small
set of modes plus targeted stories.

System contracts, from the design principles and specs:

- Text contrast 4.5:1, or 3:1 for large text, in both themes.
- Controls and graph elements 3:1 against their background.
- Visible focus ring on every interactive element.
- No horizontal page scroll at 390px.
- Touch targets at least 44px on phones.
- Minimum text 12px in every density.
- Density never changes focus rings or hierarchy.
- Color is never the only signal.
- Reduced motion removes movement.
- Focus is never lost during an exit; exiting content is inert.
- Animation causes no layout shift of surrounding content.

## 6. Writing rules

- Name stories by state or behavior: `Loading`, `DisabledIgnoresClick`,
  `EscapeRestoresFocus`.
- Find elements the way a user would: role and accessible name, then label,
  then text. Use `data-testid` only when nothing user-facing exists.
- Drive with `userEvent`. Wait with `findBy*` or retrying assertions, never
  fixed sleeps.
- Control data with args and mocks. No live network, random values, or current
  time.
- Spy on callbacks with `fn()` and assert both calls and non-calls.
- One behavior per story.
- Use the repository's existing `Meta`/`StoryObj` style and `within(canvasElement)`.
- Always `await expect(...)` in `play` functions. Storybook matchers are
  thenables; Sonar flags unawaited calls.
- Import `describe`, `expect`, and `it` explicitly from `vitest` in colocated
  tests.
- Keep component tests focused on behavior. Use Playwright for compiled CSS,
  cascade layers, responsive geometry, and assembled flows.

## 7. Accessibility

- Every package preview sets `parameters.a11y.test = "error"`.
- Disable a rule only for one story, with a comment giving the reason and a
  tracking issue.
- Automated checks find only part of the problem. Before each release, do a
  keyboard-only pass and a screen reader pass over changed interactive
  components.

## 8. Visual and CSS testing

- Chromatic is the intended single baseline authority for component
  appearance. It is not configured yet in this repository.
- Do not add a parallel Playwright screenshot suite unless Chromatic access is
  blocked.
- Use Playwright computed-style contracts for exact token values.
- Make stories deterministic: bundled fonts, fixed data and dates, settled
  loading, no looping animation at capture.
- Agents never approve visual baselines.

## 9. E2E and compatibility

- Keep E2E to a small set of critical flows.
- Each flow uses committed fixtures, asserts visible outcomes, and fails on
  unexpected page errors and unhandled rejections.
- Playwright specs must target play-free stories so initial state and geometry
  remain deterministic.
- Local Chromium, Firefox, and WebKit are engines, not shipped browsers.
- BrowserStack is not configured in this repository.

## 10. Reliability and coverage

- Retries collect evidence; a pass on retry is reported as flaky and gets an
  issue.
- A quarantined test needs an owner, an issue, and an expiry.
- Upload traces, screenshots, and reports on failure.
- Record a coverage baseline per package and block regressions on changed code.
  No global percentage target. Report unit and browser coverage separately.
- CI must fail if a package's expected tests are not discovered.
- All local tests run without hosted-service credentials.

## 11. Merge gates

Current PR gates:

- Static checks, unit tests, builds, and consumer typecheck.
- Storybook build and tests in Firefox and WebKit on Linux; macOS only when
  story-relevant changes are detected.
- Playwright E2E on Linux for packages that define `test:e2e`.
- Accessibility tests at error level in package Storybook previews.

Proposed but not currently configured:

- Chromium in shared Storybook and E2E projects.
- Chromatic visual review on every PR.
- BrowserStack nightly and release runs.
- Coverage regression gates.
- Skill validation in CI.

## 12. Agent rules

Put this block in `AGENTS.md` and link back to this page:

```markdown
## Testing rules

- A change to component behavior needs a story with a play function.
- A new visual state needs a story.
- A bug fix needs a test that failed before the fix.
- Query by role and accessible name. No fixed sleeps, live network, or current time.
- Run typecheck, lint, unit, Storybook, and affected E2E tests before reporting done.
  Report the commands run and their results, and anything not run.
- Never, without explicit approval: skip or delete a test, weaken an assertion,
  raise a timeout or retry count, disable an a11y rule, change CI path filters,
  or approve a visual baseline.
- If a test fails and the cause is unclear, stop and report it.
```

## 13. Known gaps

- Demo Storybook `play` and a11y checks are not executed by CI because the
  demo has no `test-storybook` script.
- Root `AGENTS.md` and CI comments still describe some E2E scopes more
  narrowly than the recursive CI command.
- Some Playwright specs target stories that carry `play` functions.
- Skill validation is not a CI job.
- Intent validates structure, links, and code fences. It does not fully
  typecheck skill code blocks with the installed TypeScript 7.1.2.
- Existing skill metadata declares `library_version: 0.1.0` while packages are
  at `0.2.2`.

## References

- [Storybook: Component testing, a practical guide](https://storybook.js.org/blog/component-testing-a-practical-guide-for-frontend-developers/)
- [Chromatic: Frontend testing guide](https://www.chromatic.com/frontend-testing-guide)
- [BrowserStack: Playwright on real iOS devices](https://www.browserstack.com/docs/automate/playwright/playwright-ios/nodejs)
- [Colophon Design Principles](design-principles.md)
- [Colophon — Testing Strategy](https://nickrobison.atlassian.net/wiki/x/AQAFbw)
- [Colophon — Design System Spec](https://nickrobison.atlassian.net/wiki/spaces/ZK/pages/1837236225/Colophon+Design+System+Spec)
- [Colophon — Motion Spec](https://nickrobison.atlassian.net/wiki/spaces/ZK/pages/1860435969/Colophon+Motion+Spec)
