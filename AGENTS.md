# AGENTS.md

Guidance for AI agents and humans working in this repository.

## Project

Colophon is a React 19 design-system monorepo managed with pnpm. It contains the
`@nickrobison/colophon` component library, `@nickrobison/colophon-forms`, and a
demo app. Keep changes focused on the package or app they affect.

| Path                      | Package                       | Purpose                                                           |
| ------------------------- | ----------------------------- | ----------------------------------------------------------------- |
| `packages/colophon`       | `@nickrobison/colophon`       | Foundations and primitives: tokens, Button, Card, Badge, AppShell |
| `packages/colophon-forms` | `@nickrobison/colophon-forms` | Form primitives built on React Aria Components + TanStack Form    |
| `packages/colophon-table` | `@nickrobison/colophon-table` | Dense, comparison-focused data tables built on TanStack Table     |
| `apps/demo`               | `@nickrobison/colophon-demo`  | Vite demo app (component Storybooks live in packages)             |
| `figma`                   | —                             | Figma Make prototype, not part of the workspace build             |

Workspace globs live in `pnpm-workspace.yaml` (`packages/*`, `apps/*`), so any
new package under either directory is picked up automatically.

`apps/demo/src/main.tsx` mounts `App.tsx`. `DashboardPage`, `DocumentPage`,
`FormsPage`, and `TablesPage` under `apps/demo/src/pages` are legacy, unrouted
Figma-parity reference pages kept for design comparison; they are not mounted by
the demo entry, but their unit tests must keep passing.

## Development setup

- Use Node.js 22 or newer and pnpm 10.33.2.
- Install dependencies with `pnpm install --frozen-lockfile`.
- Run workspace commands from the repository root unless a package-specific
  command is needed.
- Toolchain: **oxfmt** (formatter, `.oxfmtrc.json`) and **oxlint** (linter,
  `.oxlintrc.json`). See root `package.json` for pinned versions.

## Implementation practices

- Before building or modifying any component, read
  [`docs/design-principles.md`](docs/design-principles.md). It condenses the
  design specs into agent-facing guidelines: core principles, tokens, depth
  and layering, motion, accessibility, and the forms, table, and chart rules,
  ending with a per-component checklist. Each package's own `AGENTS.md` points
  to the sections that matter most for that package.
- Follow the existing component patterns in `packages/colophon/src/components`
  and colocate component tests and Storybook stories with the component.
- Build interactive UI with `react-aria-components` primitives. Do not import
  directly from `react-aria` or `react-stately`, and do not hand-roll focus
  management, keyboard interaction, or ARIA when a React Aria component already
  provides it.
- Pass dynamic lists to React Aria collection components (`ListBox`, `Menu`,
  `Select`'s inner `ListBox`, `TabList`/`TabPanels`, `Table`, `Tree`,
  `GridList`, `TagGroup`) through their `items` prop and a render function
  child. Do not render a manual `.map` inside those components. Use
  `dependencies` when a render function depends on external state so the
  collection cache invalidates. Do not put interactive controls inside a
  `ListBoxItem`/`option` (it has presentational children and triggers the
  `nested-interactive` a11y failure); when an item needs its own buttons or
  links, render it through `GridList`/`GridListItem`, whose rows contain grid
  cells that permit interactive descendants. The colophon-table TanStack
  components (`SimpleTable`, `DataTable`, `TableHead`, `Summary`,
  `MobileCards`) are the deliberate exception. Presentational/non-interactive
  semantic lists (`nav`, `ol`/`ul` anchors, badge lists, static `<li>` rows)
  stay plain markup, as do `RadioGroup`/`ToggleButtonGroup` options because
  those RAC components do not accept `items`.
- Declare component props as read-only: `Readonly<Props>` on the component
  signature or `readonly` members in the interface. Props are inputs, never
  mutation targets.
- Keep optional props as `?: T`. Do not declare `?: T | undefined` or
  `T | null | undefined` unless `null` and `undefined` carry distinct meaning
  for the component. A caller that may hold `undefined` should use a
  conditional spread instead of widening the prop type.
- Reuse before writing. Search `packages/*/src` for an existing component, hook,
  or utility before adding a new one, and extract shared code instead of
  copying it across packages. A second copy of the same logic is a defect.
- Prefer existing Colophon design tokens and component styles over introducing
  one-off visual values. Keep public component props and exports typed.
- Preserve accessible names, keyboard behavior, and focus and error states.
  Add or update tests for changed behavior, including relevant interaction
  states.
- Package CSS entrypoints declare canonical layer order before any component
  layer. Component packages compile Tailwind utilities independently into the
  lower-priority `utilities.package` sublayer against
  `@nickrobison/colophon/theme.css` and scan only their own `src` via `@source`;
  computed-style helpers live in `@nickrobison/colophon-tools/playwright/css`.
- Keep dependencies and public API changes to a minimum. Do not update the
  lockfile unless dependencies actually change.
- Format with the repository's Oxfmt configuration (100-column print width,
  semicolons, double quotes, trailing commas).

<!--
`@nickrobison/colophon` intentionally ships source: its exports point to
`src/index.ts`, `src/foundation/tokens.css`, and `src/components.css`. Keep
`src/` in its `files` list instead of shipping unused build output.
-->

## Testing conventions

- Read [`docs/testing-conventions.md`](docs/testing-conventions.md) before changing
  component behavior, stories, hooks, CSS, or UI tests.
- Use the `component-testing` skill for test design and level selection.
- A component behavior change needs a story with a play function; a new visual
  state needs a story; a bug fix needs a failing test first.
- Playwright specs target play-free stories so initial state and geometry remain
  deterministic.
- CI recursively runs every package that defines a script; check `package.json`
  instead of assuming scope.

## Commands

The recursive scripts cover every workspace package.

```bash
pnpm run format        # oxfmt (writes)
pnpm run format:check  # oxfmt --check (CI gate)
pnpm run lint          # oxlint, then tsc --noEmit per package
pnpm run lint:fix      # oxlint --fix
pnpm run test          # vitest run --coverage, per package
pnpm run build         # tsc typecheck + vite build, per package
pnpm run typecheck:consumer  # typecheck packed tarballs in a standalone npm consumer

pnpm storybook         # colophon Storybook dev server
```

## Quality gates

Before submitting, run the checks that apply to the change, in this order:

```sh
pnpm run format:check  # oxfmt; run `pnpm run format` if it fails, then re-check
pnpm run lint          # oxlint, then tsc --noEmit per package
pnpm run test          # vitest run --coverage, per package
pnpm run build         # tsc typecheck + vite build, per package
pnpm run typecheck:consumer  # packed tarballs in a standalone npm consumer
```

Never open a PR with any of these failing, even if the failure looks unrelated
to the change. Check exit codes with redirection, not pipelines (see below).

These are the repository's CI format/lint, test, and build checks. If a change
affects component CSS, cascade layers, state styling, or demo layout, update
the affected package's `e2e/styles.spec.ts` with computed-style or geometry
assertions and run its Playwright suite (`pnpm --filter <pkg> test:e2e`).
Computed-style Playwright tests are the CSS regression gate; jsdom tests do
not load compiled utility layers.

If a change affects Storybook stories or their behavior, also run the relevant
Storybook build and tests:

```sh
pnpm --filter @nickrobison/colophon playwright:install
pnpm --filter @nickrobison/colophon test-storybook
```

`test-storybook` runs the stories' `play` functions and the a11y checks in
Firefox and WebKit via Vitest browser mode (`@storybook/addon-vitest`). There is
no separate Storybook build step: the Vitest plugin loads the Storybook config
directly.

If a change affects the component skills, validate them with
`pnpm run validate:skills`.

All of the above must be clean before committing.

Do not commit generated output. These are gitignored and CI rebuilds them:
`dist/`, `coverage/`, `storybook-static/`, `test-results/`, `playwright-report/`.

### Generated and ignored paths

These paths are tooling-generated and should never be committed or formatted:

- `.omo/` — agent run artifacts (evidence)
- `.opencode/` — OpenCode agent config
- `logs/` — agent session logs
- `opencode.json` — generated tooling config
- `**/.storybook/storybook.lock` — Storybook build lock files

`oxfmt` (`format:check`) is configured via `ignorePatterns` in
`.oxfmtrc.json` to skip generated paths, so the quality gate does not fail on
untracked artifacts.

### Verifying commands correctly

**Never pipe `pnpm` through `head` or `tail` to read its exit code.** The
pipeline reports the exit status of the last command in the pipe, not `pnpm`'s,
so a failing check reads as a pass. Redirect to a file instead:

```bash
pnpm run lint > /tmp/lint.txt 2>&1; echo "LINT=$?"   # check LINT=0
grep -E 'error|warning' /tmp/lint.txt
```

This has silently produced false "LINT=0" readings more than once in this repo.

### Knowing which CI job covers your change

`.github/workflows/ci.yml` runs on every PR. Some jobs are workspace-wide and
others are package-scoped via `pnpm --filter`, so **check which package a job
actually covers** before assuming a change is exercised:

| Job                     | Scope                                                                                                                                                                                                                                                                                                                                                                                      |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `lint`, `test`, `build` | Whole workspace (recursive scripts)                                                                                                                                                                                                                                                                                                                                                        |
| `consumer-typecheck`    | Packs every publishable package and typechecks the tarballs together in a standalone npm consumer project, covering installed-layout type resolution and merged config domains                                                                                                                                                                                                             |
| `ui-tests`              | Matrix: `ubuntu-latest`, `macos-latest`. Runs Storybook tests for `colophon`, `colophon-forms`, `colophon-table`, and `colophon-pdf` (Firefox + WebKit), plus Playwright e2e tests for `colophon-forms`, `colophon-table`, and `colophon-pdf` on Linux. macOS legs are skipped unless the diff touches stories, component/foundation CSS, `.storybook` config, build tooling, or CI itself |

All jobs share the `.github/actions/setup` composite action (checkout, pnpm,
Node 22, `pnpm install --frozen-lockfile`) — update action versions there, not
per job.

Adding tests to a package does **not** automatically add a CI job for them. The
root `test` script does not run Playwright, so a green local `pnpm run test`
says nothing about E2E — run the relevant `pnpm --filter <pkg> test:e2e` when
you touch E2E specs or the stories they drive.

## Conventions that will bite you

- **`exactOptionalPropertyTypes` is enabled.** An optional prop declared
  `errorMessage?: string` cannot be assigned an explicit `undefined` (TS2375).
  Keep the prop as `?: T` and omit it or pass a conditional spread at the call
  site; do not widen it to `T | undefined` and do not cast the call site.
- **Never pipe `pnpm` output when checking exit codes** — see above.
- React Aria's `className` accepts a string **or** a render-props callback.
  Interpolating it into a template literal stringifies the function source.
  `composeClassName` in `colophon-forms` handles this.
- `FieldError` renders only while React Aria considers the field invalid, and
  only the **first** `slot="description"` in a component is registered.
- **A story carrying a `play` function mutates after load.** Playwright specs
  must target play-free stories, or explicitly account for that mutation.

## Working on a package

Each package is self-contained: `src/`, `stories/`, `.storybook/`, and its own
`package.json`. Package-level `lint` is `tsc --noEmit -p tsconfig.json`, which
is the authoritative type check — prefer it over editor diagnostics.

Run package-scoped commands with `pnpm --filter <pkg> <script>`, e.g.

```bash
pnpm --filter @nickrobison/colophon-forms test
```
