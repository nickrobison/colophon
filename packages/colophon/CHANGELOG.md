# Changelog

## 0.4.0

### Minor Changes

- [#478](https://github.com/nickrobison/colophon/pull/478) [`7e63534`](https://github.com/nickrobison/colophon/commit/7e63534d0133416e3d3967c6a1ede57d0fe04d6d) Thanks [@nickrobison](https://github.com/nickrobison)! - Move search debouncing into core `CphSearch` using TanStack Pacer and Luxon `Duration`. `CphSearch` keeps `onQueryChange` immediate and adds `debounce`, `onDebouncedQueryChange`, and a ref handle to reschedule the debounced query after external search options change. Empty queries clear immediately and cancel pending work, and the initial query does not fire on mount. `CphPdfSearch` replaces the numeric `debounceMs` prop with `debounce: Duration`, uses the shared debounced callback, and runs option changes through the same debounce.

### Patch Changes

- [#479](https://github.com/nickrobison/colophon/pull/479) [`272c3c1`](https://github.com/nickrobison/colophon/commit/272c3c12366446ea3791761afe556970def13b1b) Thanks [@nickrobison](https://github.com/nickrobison)! - Render `CphTopicList` through a React Aria collection while keeping its semantic list markup, so rows, scale, and density updates stay in sync.
- Updated dependencies [[`b4ca50d`](https://github.com/nickrobison/colophon/commit/b4ca50d0dda203e36fe7b11323ec0ba918878df1)]:
  - @nickrobison/colophon-config@0.4.0

## 0.3.0

### Minor Changes

- [#425](https://github.com/nickrobison/colophon/pull/425) [`bd5c930`](https://github.com/nickrobison/colophon/commit/bd5c93065b452c6213e8df85efebb9e86a73be91) Thanks [@nickrobison](https://github.com/nickrobison)! - Expose configurable topbar height and full-bleed content layout for CphAppShell and CphContent.

- [#476](https://github.com/nickrobison/colophon/pull/476) [`cbe9baa`](https://github.com/nickrobison/colophon/commit/cbe9baaaeb49a2cca0896b3f9909cab34578d931) Thanks [@nickrobison](https://github.com/nickrobison)! - Release 0.3.0

### Patch Changes

- [#447](https://github.com/nickrobison/colophon/pull/447) [`595359a`](https://github.com/nickrobison/colophon/commit/595359a068a0933799e3177944679b67d290e97a) Thanks [@nickrobison](https://github.com/nickrobison)! - Declare the canonical CSS cascade layer order in every package stylesheet so component styles stay below utilities regardless of import order.

- [#457](https://github.com/nickrobison/colophon/pull/457) [`c6a0550`](https://github.com/nickrobison/colophon/commit/c6a0550bca3cc9dec647864d2f4996f850a097b5) Thanks [@nickrobison](https://github.com/nickrobison)! - Align the demo-facing palette with the Figma reference: restore decorative sage values, add an accessible Figma-hue `--cph-orange-fill` surface companion for primary actions, insight panels, avatars, count badges, masthead marks, and form submits, and make `--cph-on-accent` theme-aware so orange fills keep AA text contrast in light and dark themes.

- [#459](https://github.com/nickrobison/colophon/pull/459) [`7589e4d`](https://github.com/nickrobison/colophon/commit/7589e4db94fc246038b31fe5f317ada1dfca8b9c) Thanks [@nickrobison](https://github.com/nickrobison)! - Make density modes convey information density, not just spacing: components conditionally render secondary content through density context instead of relying on CSS hiding, compact keeps primary content with a summary, dense keeps primary values/status/actions and a table-first register default. Under a config provider, density preferences flow through the `core` domain and persist via configured storage through the optional preferences hook.

- [#448](https://github.com/nickrobison/colophon/pull/448) [`acdb655`](https://github.com/nickrobison/colophon/commit/acdb655be76c96b04bc6b03dd1e3433d8b043d6a) Thanks [@nickrobison](https://github.com/nickrobison)! - Move shared Vitest/Vite/Playwright config helpers and Playwright CSS assertions into the private `@nickrobison/colophon-tools` workspace package; update consumer configs to import via package specifiers.

- [#453](https://github.com/nickrobison/colophon/pull/453) [`c1c100b`](https://github.com/nickrobison/colophon/commit/c1c100b8164b3f817a4004afdfe6ae254943ccbb) Thanks [@nickrobison](https://github.com/nickrobison)! - Contain mobile topbar actions within the viewport, preserve usable search width without horizontal page overflow, and keep keyboard focus outlines visible inside the action scroller.

- [#449](https://github.com/nickrobison/colophon/pull/449) [`583aa5b`](https://github.com/nickrobison/colophon/commit/583aa5bb297e4a81285df3030a5c7ed9ca88d826) Thanks [@nickrobison](https://github.com/nickrobison)! - Restore the SimpleTable selection column width and apply the shared `ease-cph-out` timing token to alert dismiss and processing retry controls.

- [#452](https://github.com/nickrobison/colophon/pull/452) [`cfa0639`](https://github.com/nickrobison/colophon/commit/cfa0639e9a9f9d20ba3ca2f223b5b3d47bef6be8) Thanks [@nickrobison](https://github.com/nickrobison)! - Wire up the shared Stryker mutation-testing config and `stryker` script across all publishable packages.

- [#450](https://github.com/nickrobison/colophon/pull/450) [`419320c`](https://github.com/nickrobison/colophon/commit/419320c1dfdf5b6e76ac1a0b160e5324b5b3af7f) Thanks [@nickrobison](https://github.com/nickrobison)! - Compile each package stylesheet's Tailwind source scan independently against the exported core theme in the lower-priority utilities.package sublayer, keep canonical cascade layers across all packages, and document the styling and Storybook lock conventions.

- [#455](https://github.com/nickrobison/colophon/pull/455) [`9aaba7d`](https://github.com/nickrobison/colophon/commit/9aaba7d2b943d4f0cb5046be29b808ffb644a677) Thanks [@nickrobison](https://github.com/nickrobison)! - Add dedicated semantic success status tokens (`--cph-success`, `--cph-success-soft`, `--cph-success-border`, `--cph-success-dot`) tuned for light and dark contrast, keep decorative sage separate, remap legacy `cph-done` utilities to the success role, and migrate success alerts, badges, form receipts, step markers, and notification states to the new tokens.
- Updated dependencies [[`7589e4d`](https://github.com/nickrobison/colophon/commit/7589e4db94fc246038b31fe5f317ada1dfca8b9c), [`62b7c41`](https://github.com/nickrobison/colophon/commit/62b7c417a8e213406f7b007e808aca9283044384), [`acdb655`](https://github.com/nickrobison/colophon/commit/acdb655be76c96b04bc6b03dd1e3433d8b043d6a), [`cbe9baa`](https://github.com/nickrobison/colophon/commit/cbe9baaaeb49a2cca0896b3f9909cab34578d931), [`cfa0639`](https://github.com/nickrobison/colophon/commit/cfa0639e9a9f9d20ba3ca2f223b5b3d47bef6be8)]:
  - @nickrobison/colophon-config@0.3.0

## 0.2.2

### Patch Changes

- [#417](https://github.com/nickrobison/colophon/pull/417) [`75c4207`](https://github.com/nickrobison/colophon/commit/75c4207ff8be0012c7f9ab710309e314349ac15a) Thanks [@nickrobison](https://github.com/nickrobison)! - Add automated release pipeline: changesets for versioning and changelogs, npm trusted publishing (OIDC) from GitHub Actions with Sigstore provenance. See [#415](https://github.com/nickrobison/colophon/issues/415).
- Updated dependencies [[`75c4207`](https://github.com/nickrobison/colophon/commit/75c4207ff8be0012c7f9ab710309e314349ac15a)]:
  - @nickrobison/colophon-config@0.2.2

All notable changes to `@nickrobison/colophon` are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- Renamed the inquiry-specific core components to name their role explicitly:
  `CphTable` is now `CphInquiryRegister` (row type `CphRow` -> `CphInquiryRow`,
  props `CphTableProps` -> `CphInquiryRegisterProps`) and `CphCard` is now
  `CphInquiryCard` (props `CphCardProps` -> `CphInquiryCardProps`). The generic
  data table remains `CphDataTable` in `@nickrobison/colophon-table`. Update
  imports to the new names; the exported CSS class names are unchanged.
- `CphButton`'s `secondary` variant is now the conventional inline outline
  button (auto width, padding like `primary`, hover/press/focus states).
  The previous full-width zero-padding row style moved to the new `row`
  variant. Consumers that relied on the old row look must switch to
  `variant="row"`.

### Added

- `CphInquiryCard`: optional `className` merged onto the card root, e.g. for
  grid-spanning featured cards.
- `CphSignalTile`: `bare` prop that removes the tile border for tiles placed
  inside a hairline grid.
- `CphButton` `row` variant: full-width list-row style (the old
  `secondary` behavior). Used by `CphInsightPanel` and cursor pagination.
- `CphCollapsibleSidebar`: reusable collapsible sidebar/pane primitive.
  Collapses to a rail via the `cph-collapsible-sidebar--collapsed` root
  modifier; the trigger keeps the header, actions, and chevron, and panel
  content is hidden while collapsed.
- `CphTableOfContents`: optional `onSelect` callback, called with the
  click event and the item when a link is clicked. The anchor keeps its
  `href`; a consumer can call `event.preventDefault()` to keep the current
  route and handle the click itself (for example, scrolling to the target
  section).

[Unreleased]: https://github.com/nickrobison/colophon/compare/master...HEAD
