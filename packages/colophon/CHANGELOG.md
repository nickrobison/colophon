# Changelog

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
