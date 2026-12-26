# Colophon

A working scholar's ledger: calm, dense, typographic, where color is a signal
rather than decoration.

Colophon is a React 19 design system for data-heavy apps — dashboards, lists,
tables, record management, and visual exploration. It is built on
[React Aria Components](https://react-spectrum.adobe.com/react-aria/) and
styled with Tailwind CSS v4.

**Status: in development (unreleased).** APIs may change before the first
publish.

## Packages

| Package                                                                  | What it is                                                        |
| ------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| [`@nickrobison/colophon`](packages/colophon)                             | Foundations and primitives: tokens, Button, Card, Badge, AppShell |
| [`@nickrobison/colophon-forms`](packages/colophon-forms)                 | Form primitives on React Aria Components + TanStack Form          |
| [`@nickrobison/colophon-table`](packages/colophon-table)                 | Dense, comparison-focused tables on TanStack Table                |
| [`@nickrobison/colophon-config`](packages/colophon-config)               | Unified configuration: domains, resolution, providers, hooks      |
| [`@nickrobison/colophon-notifications`](packages/colophon-notifications) | Toast + notification-center components on sonner                  |
| [`@nickrobison/colophon-pdf`](packages/colophon-pdf)                     | PDF document-studio components on EmbedPDF headless mode          |
| [`@nickrobison/colophon-demo`](apps/demo)                                | Vite demo app                                                     |
| [`figma/`](figma)                                                        | Figma Make prototype — not part of the workspace build            |

## Getting started

Requires Node.js 22+ and pnpm.

```sh
pnpm install --frozen-lockfile
```

Explore the components in Storybook:

```sh
pnpm storybook         # component library stories (port 6006)
pnpm storybook:demo    # demo app stories (port 6007)
pnpm demo              # run the demo app
```

The quickest way to see the system in action is the demo app, which uses every
package the way a consuming app would.

## Development

```sh
pnpm run format        # oxfmt (writes)
pnpm run format:check  # oxfmt --check (CI gate)
pnpm run lint          # oxlint + stylelint, then tsc --noEmit per package
pnpm run test          # vitest with coverage, per package
pnpm run build         # type-check + vite build, per package
```

Pull requests run all of these in CI, plus Storybook interaction and
accessibility tests and the e2e Playwright suites — see
[`.github/workflows/ci.yml`](.github/workflows/ci.yml).

## Documentation

- [**Design principles**](docs/design-principles.md) — the condensed,
  agent-facing version of the design specs: principles, tokens, depth and
  layering, motion, accessibility, and the forms, table, and chart rules.
- [`AGENTS.md`](AGENTS.md) — guidance for AI agents and humans working in this
  repository (setup, conventions, quality gates).

## License

MIT
