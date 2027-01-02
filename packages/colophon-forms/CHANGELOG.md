# Changelog

## 0.4.0

### Patch Changes

- Updated dependencies [[`b4ca50d`](https://github.com/nickrobison/colophon/commit/b4ca50d0dda203e36fe7b11323ec0ba918878df1), [`272c3c1`](https://github.com/nickrobison/colophon/commit/272c3c12366446ea3791761afe556970def13b1b), [`7e63534`](https://github.com/nickrobison/colophon/commit/7e63534d0133416e3d3967c6a1ede57d0fe04d6d)]:
  - @nickrobison/colophon-config@0.4.0
  - @nickrobison/colophon@0.4.0

## 0.3.0

### Minor Changes

- [#476](https://github.com/nickrobison/colophon/pull/476) [`cbe9baa`](https://github.com/nickrobison/colophon/commit/cbe9baaaeb49a2cca0896b3f9909cab34578d931) Thanks [@nickrobison](https://github.com/nickrobison)! - Release 0.3.0

### Patch Changes

- [#447](https://github.com/nickrobison/colophon/pull/447) [`595359a`](https://github.com/nickrobison/colophon/commit/595359a068a0933799e3177944679b67d290e97a) Thanks [@nickrobison](https://github.com/nickrobison)! - Declare the canonical CSS cascade layer order in every package stylesheet so component styles stay below utilities regardless of import order.

- [#457](https://github.com/nickrobison/colophon/pull/457) [`c6a0550`](https://github.com/nickrobison/colophon/commit/c6a0550bca3cc9dec647864d2f4996f850a097b5) Thanks [@nickrobison](https://github.com/nickrobison)! - Align the demo-facing palette with the Figma reference: restore decorative sage values, add an accessible Figma-hue `--cph-orange-fill` surface companion for primary actions, insight panels, avatars, count badges, masthead marks, and form submits, and make `--cph-on-accent` theme-aware so orange fills keep AA text contrast in light and dark themes.

- [#448](https://github.com/nickrobison/colophon/pull/448) [`acdb655`](https://github.com/nickrobison/colophon/commit/acdb655be76c96b04bc6b03dd1e3433d8b043d6a) Thanks [@nickrobison](https://github.com/nickrobison)! - Move shared Vitest/Vite/Playwright config helpers and Playwright CSS assertions into the private `@nickrobison/colophon-tools` workspace package; update consumer configs to import via package specifiers.

- [#452](https://github.com/nickrobison/colophon/pull/452) [`cfa0639`](https://github.com/nickrobison/colophon/commit/cfa0639e9a9f9d20ba3ca2f223b5b3d47bef6be8) Thanks [@nickrobison](https://github.com/nickrobison)! - Wire up the shared Stryker mutation-testing config and `stryker` script across all publishable packages.

- [#450](https://github.com/nickrobison/colophon/pull/450) [`419320c`](https://github.com/nickrobison/colophon/commit/419320c1dfdf5b6e76ac1a0b160e5324b5b3af7f) Thanks [@nickrobison](https://github.com/nickrobison)! - Compile each package stylesheet's Tailwind source scan independently against the exported core theme in the lower-priority utilities.package sublayer, keep canonical cascade layers across all packages, and document the styling and Storybook lock conventions.

- [#455](https://github.com/nickrobison/colophon/pull/455) [`9aaba7d`](https://github.com/nickrobison/colophon/commit/9aaba7d2b943d4f0cb5046be29b808ffb644a677) Thanks [@nickrobison](https://github.com/nickrobison)! - Add dedicated semantic success status tokens (`--cph-success`, `--cph-success-soft`, `--cph-success-border`, `--cph-success-dot`) tuned for light and dark contrast, keep decorative sage separate, remap legacy `cph-done` utilities to the success role, and migrate success alerts, badges, form receipts, step markers, and notification states to the new tokens.
- Updated dependencies [[`595359a`](https://github.com/nickrobison/colophon/commit/595359a068a0933799e3177944679b67d290e97a), [`c6a0550`](https://github.com/nickrobison/colophon/commit/c6a0550bca3cc9dec647864d2f4996f850a097b5), [`7589e4d`](https://github.com/nickrobison/colophon/commit/7589e4db94fc246038b31fe5f317ada1dfca8b9c), [`62b7c41`](https://github.com/nickrobison/colophon/commit/62b7c417a8e213406f7b007e808aca9283044384), [`bd5c930`](https://github.com/nickrobison/colophon/commit/bd5c93065b452c6213e8df85efebb9e86a73be91), [`acdb655`](https://github.com/nickrobison/colophon/commit/acdb655be76c96b04bc6b03dd1e3433d8b043d6a), [`cbe9baa`](https://github.com/nickrobison/colophon/commit/cbe9baaaeb49a2cca0896b3f9909cab34578d931), [`c1c100b`](https://github.com/nickrobison/colophon/commit/c1c100b8164b3f817a4004afdfe6ae254943ccbb), [`583aa5b`](https://github.com/nickrobison/colophon/commit/583aa5bb297e4a81285df3030a5c7ed9ca88d826), [`cfa0639`](https://github.com/nickrobison/colophon/commit/cfa0639e9a9f9d20ba3ca2f223b5b3d47bef6be8), [`419320c`](https://github.com/nickrobison/colophon/commit/419320c1dfdf5b6e76ac1a0b160e5324b5b3af7f), [`9aaba7d`](https://github.com/nickrobison/colophon/commit/9aaba7d2b943d4f0cb5046be29b808ffb644a677)]:
  - @nickrobison/colophon@0.3.0
  - @nickrobison/colophon-config@0.3.0

## 0.2.2

### Patch Changes

- [#417](https://github.com/nickrobison/colophon/pull/417) [`75c4207`](https://github.com/nickrobison/colophon/commit/75c4207ff8be0012c7f9ab710309e314349ac15a) Thanks [@nickrobison](https://github.com/nickrobison)! - Add automated release pipeline: changesets for versioning and changelogs, npm trusted publishing (OIDC) from GitHub Actions with Sigstore provenance. See [#415](https://github.com/nickrobison/colophon/issues/415).
- Updated dependencies [[`75c4207`](https://github.com/nickrobison/colophon/commit/75c4207ff8be0012c7f9ab710309e314349ac15a)]:
  - @nickrobison/colophon@0.2.2
  - @nickrobison/colophon-config@0.2.2

All notable changes to `@nickrobison/colophon-forms` are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- `CphField`: `inputClassName` merges a class onto the underlying input
  control.
- `CphCheckboxGroup`: `errorFallbackLabel` prop overrides the fallback alert
  copy shown when the group is invalid without an error message.
- `CphNumberField`: numeric input built on the react-aria-components
  `NumberField` primitive, with label/help/error wiring, `min`/`max`/`step`/
  `defaultValue` support, and opt-in custom steppers (`steppers`). Native spin
  buttons are suppressed via CSS unless `steppers` is set.
- `useCphForm` hook: single `useForm` wiring for the package — TanStack's form
  plus Colophon defaults (Standard Schema composed with inline submit
  validators, serialized debounced autosave). `CphForm` now delegates to it;
  its public API is unchanged.
- `useCphField` hook: binds a TanStack form field to a `CphField` without the
  `form.Field` render-prop boilerplate. Raw Colophon validators (e.g.
  `required`, `email`) are wrapped in `toValidator` automatically, and
  validation runs on blur and on submit by default
  (`validateOn: "change"` opts into change timing).
- `cphFieldId` helper: the `<name>-field` field-id convention shared by field
  bindings and error-summary links.
- `CphTabs`: controlled tab list + panel pair for import-style content switching
  (e.g. single-file vs bulk-directory import modes). Controlled via `value` +
  `onChange`; pass `defaultValue` for uncontrolled usage. Built on the
  react-aria-components `Tabs` primitives with full keyboard + ARIA wiring, and
  styled after the menubar tab language.

### Changed

- `CphForm`'s `getFieldId` now defaults to the documented `<name>-field`
  convention instead of the identity mapping. Forms whose field ids already
  follow that convention are unaffected; consumers that relied on the identity
  mapping should pass `getFieldId={(name) => name}` explicitly.

[Unreleased]: https://github.com/nickrobison/colophon/compare/d8b0e54...HEAD
