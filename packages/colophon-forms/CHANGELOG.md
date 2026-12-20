# Changelog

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
