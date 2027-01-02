# @nickrobison/colophon-config

## 0.4.0

### Patch Changes

- [#481](https://github.com/nickrobison/colophon/pull/481) [`b4ca50d`](https://github.com/nickrobison/colophon/commit/b4ca50d0dda203e36fe7b11323ec0ba918878df1) Thanks [@nickrobison](https://github.com/nickrobison)! - Move `@types/node` to devDependencies and remove the main-entry `process.env` type leak so browser consumers do not require Node types.

## 0.3.0

### Minor Changes

- [#476](https://github.com/nickrobison/colophon/pull/476) [`cbe9baa`](https://github.com/nickrobison/colophon/commit/cbe9baaaeb49a2cca0896b3f9909cab34578d931) Thanks [@nickrobison](https://github.com/nickrobison)! - Release 0.3.0

### Patch Changes

- [#459](https://github.com/nickrobison/colophon/pull/459) [`7589e4d`](https://github.com/nickrobison/colophon/commit/7589e4db94fc246038b31fe5f317ada1dfca8b9c) Thanks [@nickrobison](https://github.com/nickrobison)! - Make density modes convey information density, not just spacing: components conditionally render secondary content through density context instead of relying on CSS hiding, compact keeps primary content with a summary, dense keeps primary values/status/actions and a table-first register default. Under a config provider, density preferences flow through the `core` domain and persist via configured storage through the optional preferences hook.

- [#451](https://github.com/nickrobison/colophon/pull/451) [`62b7c41`](https://github.com/nickrobison/colophon/commit/62b7c417a8e213406f7b007e808aca9283044384) Thanks [@nickrobison](https://github.com/nickrobison)! - Merge partial preference writes with existing domain preferences so setting one field no longer drops sibling fields.

- [#448](https://github.com/nickrobison/colophon/pull/448) [`acdb655`](https://github.com/nickrobison/colophon/commit/acdb655be76c96b04bc6b03dd1e3433d8b043d6a) Thanks [@nickrobison](https://github.com/nickrobison)! - Move shared Vitest/Vite/Playwright config helpers and Playwright CSS assertions into the private `@nickrobison/colophon-tools` workspace package; update consumer configs to import via package specifiers.

- [#452](https://github.com/nickrobison/colophon/pull/452) [`cfa0639`](https://github.com/nickrobison/colophon/commit/cfa0639e9a9f9d20ba3ca2f223b5b3d47bef6be8) Thanks [@nickrobison](https://github.com/nickrobison)! - Wire up the shared Stryker mutation-testing config and `stryker` script across all publishable packages.

## 0.2.2

### Patch Changes

- [#417](https://github.com/nickrobison/colophon/pull/417) [`75c4207`](https://github.com/nickrobison/colophon/commit/75c4207ff8be0012c7f9ab710309e314349ac15a) Thanks [@nickrobison](https://github.com/nickrobison)! - Add automated release pipeline: changesets for versioning and changelogs, npm trusted publishing (OIDC) from GitHub Actions with Sigstore provenance. See [#415](https://github.com/nickrobison/colophon/issues/415).
