# @nickrobison/colophon-charts

Colophon charts — calm, honest, typographic chart components built on [TanStack Charts](https://tanstack.com/charts).

## Status: in development (unreleased)

This package implements the chart grammar (TanStack Charts v1.5) as a set of
Colophon components — `CphLineChart` (line + area), `CphBarChart`, `CphComboChart`
(bar + line), `CphDonutChart`, `CphScatterChart`, and `CphHeatmap` — plus the
shared chrome (`CphChartFrame`, `CphChartLegend`, `CphChartEmpty`,
`CphChartSkeleton`) and a dedicated series palette. It is not yet released; APIs
may still change before the first publish.

## What is planned

- Headless chart definitions built on [TanStack Charts](https://tanstack.com/charts)
  with the library's own focus, keyboard navigation, and tooltip behaviour.
- Design-system components: line/area, bar/column, combo (bar + line), donut,
  scatter, and heatmap charts, with empty, loading, and tooltip states.
- A `--cph-series-*` token layer derived from the existing
  `@nickrobison/colophon` tokens, kept separate from the status colors
  (sage / orange / error) so chart categories never read as status.

## Peer dependency

This package peer-depends on `@nickrobison/colophon` for its design tokens and shared
primitives. Import the token layer before the component layer:

```ts
import "@nickrobison/colophon/foundation.css";
import "@nickrobison/colophon/components.css";
import "@nickrobison/colophon-charts/chart-tokens.css";
import "@nickrobison/colophon-charts/components.css";
```

## Scripts

| Script               | Purpose                                              |
| -------------------- | ---------------------------------------------------- |
| `build`              | Type-check, then bundle the library with Vite.       |
| `lint`               | `tsc --noEmit` against the package tsconfig.         |
| `test`               | Vitest with V8 coverage.                             |
| `storybook`          | Storybook dev server on port 6412.                   |
| `build-storybook`    | Static Storybook build.                              |
| `test-storybook:ci`  | Serve the built Storybook and run interaction tests. |
| `test:e2e`           | Playwright end-to-end suite (port 6413).             |
| `playwright:install` | Install the Chromium build Playwright needs.         |

## Conventions

Built with `react-aria-components` — do not import directly from `react-aria` or `react-stately`.
Format with the repository's Oxfmt configuration. Run the workspace gates before submitting:
`pnpm run format:check`, `pnpm run lint`, `pnpm run test`, `pnpm run build`.

## License

MIT
