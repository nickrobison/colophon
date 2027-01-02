# @nickrobison/colophon

Colophon design system — calm, dense, typographic scholar's ledger. React Aria
components styled with Tailwind CSS v4.

## Status: in development (unreleased)

APIs may change before the first publish.

## Usage

Import the foundation (tokens + Tailwind theme) and component styles:

```ts
import "@nickrobison/colophon/foundation.css";
import "@nickrobison/colophon/components.css";
```

Every package stylesheet declares the canonical
`properties, theme, base, components, utilities` layer order, so importing
component CSS before `foundation.css` does not flip the cascade. Foundation
first remains the recommended order.

`foundation.css` imports Tailwind and `theme.css`, mapping the foundational
Colophon token families into Tailwind utilities (`@theme inline`, plus named
duration utilities), so the tokens are available in the consuming app.
Component- and layout-specific tokens (for example sidebar layout tokens)
remain available through the raw CSS variables.

## Date and time

Colophon exports Luxon-based date/time primitives and helpers from
`@nickrobison/colophon`: `CphAnalogClock`, `CphDigitalClock`,
`CphCalendar`, `CphRangeCalendar`, `CphDateTime`, `CphDuration`,
`CphDateRange`, `CphInterval`, `DateTime`, `Duration`, `Interval`, guarded
parsers/factories, calendar arithmetic, and RAC bridge helpers.

Date-only public values are `CphDateTime` (`DateTime<true>`) normalized to
`startOf("day")`. Use `parseIsoDate`, `dateTimeFromObject`, or
`dateTimeFromJSDate` at boundaries so raw strings or invalid Luxon objects
cannot become component state. `CphDateTime` keeps its own zone for display
and serialization; calendar cells convert through `toRacDate`/`fromRacDate`.

`CphDateRange` is an inclusive `{ start, end }` pair. It is intentionally not
Luxon `Interval`, because Luxon intervals are half-open and reject inverted
draft ranges. Use `toHalfOpenInterval` only when a native Luxon `Interval`
is required.

`CphDuration` is `Duration<true>`; durations are validated for finite,
non-negative milliseconds at construction. Negative or non-finite durations
throw, and zero is persistent in notifications.

## Styling model

Use Tailwind utilities first for layout, spacing, color, typography, and
React Aria `data-*` state variants. Component CSS in `components.css` lives in
`@layer components`, so a utility class passed by a consumer overrides the
component's default style.

Core `foundation.css` scans the core package source via `@source` so utilities
used by core components survive published builds where `node_modules` is
ignored by Tailwind's automatic content detection. Each component package's
`components.css` compiles independently: it imports Tailwind utilities into
the lower-priority `utilities.package` sublayer with source detection
disabled, references `@nickrobison/colophon/theme.css` without re-emitting the
theme, and scans only its own package source. Consumer utilities in the main
`utilities` layer therefore keep precedence over package-generated defaults.
The theme-only `theme.css` export is available for authoring additional package
or consumer CSS modules with `@reference`.

Keep semantic classes for things utilities do not express cleanly: shared
component recipes, `@keyframes`, pseudo-elements, SVG styling, sticky/pinned
table geometry, and responsive layout rules that belong to the component
itself. Prefer `data-selected`, `data-hovered`, `data-disabled`, and other
React Aria state attributes over hand-toggled state modifier classes.

## Token utilities

All utilities keep the `cph` prefix. Values are emitted as `var(--cph-*)`
references, so the runtime `[data-density]` and `[data-theme="dark"]` overrides
continue to apply wherever a utility is used.

### Color

| Utility                                         | Token                  |
| ----------------------------------------------- | ---------------------- |
| `bg-cph-paper`                                  | `--cph-paper`          |
| `bg-cph-paper-raised`                           | `--cph-paper-raised`   |
| `bg-cph-paper-deep`                             | `--cph-paper-deep`     |
| `text-cph-ink`                                  | `--cph-ink`            |
| `text-cph-ink-soft`                             | `--cph-ink-soft`       |
| `text-cph-ink-faint`                            | `--cph-ink-faint`      |
| `border-cph-line`                               | `--cph-line`           |
| `border-cph-line-dark`                          | `--cph-line-dark`      |
| `bg-cph-accent` / `text-cph-accent`             | `--cph-orange`         |
| `bg-cph-accent-soft`                            | `--cph-orange-soft`    |
| `bg-cph-accent-dark`                            | `--cph-orange-dark`    |
| `bg-cph-accent-fill`                            | `--cph-orange-fill`    |
| `bg-cph-success` / `text-cph-success`           | `--cph-success`        |
| `bg-cph-success-soft`                           | `--cph-success-soft`   |
| `border-cph-success-border`                     | `--cph-success-border` |
| `bg-cph-success-dot`                            | `--cph-success-dot`    |
| `bg-cph-done` / `text-cph-done` (legacy alias)  | `--cph-success`        |
| `bg-cph-done-soft` (legacy alias)               | `--cph-success-soft`   |
| `bg-cph-error` / `text-cph-error`               | `--cph-error`          |
| `bg-cph-error-soft`                             | `--cph-error-soft`     |
| `bg-cph-warning` / `text-cph-warning`           | `--cph-warning`        |
| `bg-cph-warning-soft`                           | `--cph-warning-soft`   |
| `bg-cph-warning-dark` / `text-cph-warning-dark` | `--cph-warning-dark`   |

Any color utility that Tailwind derives from these tokens (for example
`border-cph-accent`, `ring-cph-accent`, or `fill-cph-ink`) works too.

Status semantics: use `--cph-success*` / `cph-success*` utilities for done and
success states. `--cph-done` utilities remain as compatibility aliases for the
same success role. Decorative `--cph-sage` and `--cph-sage-soft` stay muted for
charts, ramps, and non-status accents; do not use raw sage for status meaning.

Orange fills: `--cph-orange` is the exact Figma terracotta for accents, icons,
focus rings, and lines. Large orange surfaces that carry text use
`--cph-orange-fill` (`bg-cph-accent-fill`) with `--cph-on-accent` foreground or
`--cph-white`; hover/pressed states use `--cph-orange-dark`. This keeps the
Figma hue while holding AA contrast in both themes.

### Font

| Utility          | Token              |
| ---------------- | ------------------ |
| `font-cph-serif` | `--cph-font-serif` |
| `font-cph-mono`  | `--cph-font-mono`  |
| `font-cph-sans`  | `--cph-font-sans`  |

### Spacing

| Utility                                                        | Token            |
| -------------------------------------------------------------- | ---------------- |
| `p-cph-1`, `m-cph-1`, `gap-cph-1`, `w-cph-1`, `h-cph-1` …      | `--cph-space-1`  |
| `p-cph-2`, `m-cph-2`, `gap-cph-2`, `w-cph-2`, `h-cph-2` …      | `--cph-space-2`  |
| `p-cph-3`, `m-cph-3`, `gap-cph-3`, `w-cph-3`, `h-cph-3` …      | `--cph-space-3`  |
| `p-cph-4`, `m-cph-4`, `gap-cph-4`, `w-cph-4`, `h-cph-4` …      | `--cph-space-4`  |
| `p-cph-5`, `m-cph-5`, `gap-cph-5`, `w-cph-5`, `h-cph-5` …      | `--cph-space-5`  |
| `p-cph-6`, `m-cph-6`, `gap-cph-6`, `w-cph-6`, `h-cph-6` …      | `--cph-space-6`  |
| `p-cph-8`, `m-cph-8`, `gap-cph-8`, `w-cph-8`, `h-cph-8` …      | `--cph-space-8`  |
| `p-cph-10`, `m-cph-10`, `gap-cph-10`, `w-cph-10`, `h-cph-10` … | `--cph-space-10` |

The `--spacing-*` namespace also drives `px-*`, `py-*`, `pt-*`, `mx-*`,
`my-*`, `space-x-*`, `inset-*`, `max-w-*`, `size-*`, and the other spacing and
sizing utilities Tailwind builds from that namespace.

Under `[data-density="compact"]` and `[data-density="dense"]`, the `3`, `4`,
`5`, `6`, `8`, and `10` spacing utilities shrink automatically.

### Radius

| Utility          | Token             |
| ---------------- | ----------------- |
| `rounded-cph-sm` | `--cph-radius-sm` |
| `rounded-cph-md` | `--cph-radius-md` |

### Shadow

| Utility         | Token             |
| --------------- | ----------------- |
| `shadow-cph-l1` | `--cph-shadow-l1` |
| `shadow-cph-l2` | `--cph-shadow-l2` |

Both shadows resolve to `none` under `[data-theme="dark"]`.

### Motion

| Utility           | Token             |
| ----------------- | ----------------- |
| `ease-cph-out`    | `--cph-ease-out`  |
| `duration-cph-sm` | `--cph-motion-sm` |
| `duration-cph-md` | `--cph-motion-md` |
| `duration-cph-lg` | `--cph-motion-lg` |

Tailwind v4 has no `--duration-*` theme namespace, so durations are exposed as
named utilities. The equivalent arbitrary form also works:
`duration-(--cph-motion-sm)`.

## Scripts

| Script            | Purpose                                               |
| ----------------- | ----------------------------------------------------- |
| `build`           | Type-check, then bundle the library with Vite.        |
| `lint`            | `tsc --noEmit` against the package tsconfig.          |
| `test`            | Vitest with V8 coverage.                              |
| `storybook`       | Storybook dev server on port 6006.                    |
| `build-storybook` | Static Storybook build.                               |
| `test-storybook`  | Run story interaction + a11y tests (Firefox, WebKit). |

## License

MIT
