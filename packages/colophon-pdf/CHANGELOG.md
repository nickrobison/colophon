# @nickrobison/colophon-pdf

## 0.4.0

### Minor Changes

- [#478](https://github.com/nickrobison/colophon/pull/478) [`7e63534`](https://github.com/nickrobison/colophon/commit/7e63534d0133416e3d3967c6a1ede57d0fe04d6d) Thanks [@nickrobison](https://github.com/nickrobison)! - Move search debouncing into core `CphSearch` using TanStack Pacer and Luxon `Duration`. `CphSearch` keeps `onQueryChange` immediate and adds `debounce`, `onDebouncedQueryChange`, and a ref handle to reschedule the debounced query after external search options change. Empty queries clear immediately and cancel pending work, and the initial query does not fire on mount. `CphPdfSearch` replaces the numeric `debounceMs` prop with `debounce: Duration`, uses the shared debounced callback, and runs option changes through the same debounce.

### Patch Changes

- Updated dependencies [[`b4ca50d`](https://github.com/nickrobison/colophon/commit/b4ca50d0dda203e36fe7b11323ec0ba918878df1), [`272c3c1`](https://github.com/nickrobison/colophon/commit/272c3c12366446ea3791761afe556970def13b1b), [`7e63534`](https://github.com/nickrobison/colophon/commit/7e63534d0133416e3d3967c6a1ede57d0fe04d6d)]:
  - @nickrobison/colophon-config@0.4.0
  - @nickrobison/colophon@0.4.0
  - @nickrobison/colophon-forms@0.4.0

## 0.3.0

### Minor Changes

- [#476](https://github.com/nickrobison/colophon/pull/476) [`cbe9baa`](https://github.com/nickrobison/colophon/commit/cbe9baaaeb49a2cca0896b3f9909cab34578d931) Thanks [@nickrobison](https://github.com/nickrobison)! - Release 0.3.0

### Patch Changes

- [#447](https://github.com/nickrobison/colophon/pull/447) [`595359a`](https://github.com/nickrobison/colophon/commit/595359a068a0933799e3177944679b67d290e97a) Thanks [@nickrobison](https://github.com/nickrobison)! - Declare the canonical CSS cascade layer order in every package stylesheet so component styles stay below utilities regardless of import order.

- [#448](https://github.com/nickrobison/colophon/pull/448) [`acdb655`](https://github.com/nickrobison/colophon/commit/acdb655be76c96b04bc6b03dd1e3433d8b043d6a) Thanks [@nickrobison](https://github.com/nickrobison)! - Move shared Vitest/Vite/Playwright config helpers and Playwright CSS assertions into the private `@nickrobison/colophon-tools` workspace package; update consumer configs to import via package specifiers.

- [#452](https://github.com/nickrobison/colophon/pull/452) [`cfa0639`](https://github.com/nickrobison/colophon/commit/cfa0639e9a9f9d20ba3ca2f223b5b3d47bef6be8) Thanks [@nickrobison](https://github.com/nickrobison)! - Wire up the shared Stryker mutation-testing config and `stryker` script across all publishable packages.

- [#450](https://github.com/nickrobison/colophon/pull/450) [`419320c`](https://github.com/nickrobison/colophon/commit/419320c1dfdf5b6e76ac1a0b160e5324b5b3af7f) Thanks [@nickrobison](https://github.com/nickrobison)! - Compile each package stylesheet's Tailwind source scan independently against the exported core theme in the lower-priority utilities.package sublayer, keep canonical cascade layers across all packages, and document the styling and Storybook lock conventions.
- Updated dependencies [[`595359a`](https://github.com/nickrobison/colophon/commit/595359a068a0933799e3177944679b67d290e97a), [`c6a0550`](https://github.com/nickrobison/colophon/commit/c6a0550bca3cc9dec647864d2f4996f850a097b5), [`7589e4d`](https://github.com/nickrobison/colophon/commit/7589e4db94fc246038b31fe5f317ada1dfca8b9c), [`62b7c41`](https://github.com/nickrobison/colophon/commit/62b7c417a8e213406f7b007e808aca9283044384), [`bd5c930`](https://github.com/nickrobison/colophon/commit/bd5c93065b452c6213e8df85efebb9e86a73be91), [`acdb655`](https://github.com/nickrobison/colophon/commit/acdb655be76c96b04bc6b03dd1e3433d8b043d6a), [`cbe9baa`](https://github.com/nickrobison/colophon/commit/cbe9baaaeb49a2cca0896b3f9909cab34578d931), [`c1c100b`](https://github.com/nickrobison/colophon/commit/c1c100b8164b3f817a4004afdfe6ae254943ccbb), [`583aa5b`](https://github.com/nickrobison/colophon/commit/583aa5bb297e4a81285df3030a5c7ed9ca88d826), [`cfa0639`](https://github.com/nickrobison/colophon/commit/cfa0639e9a9f9d20ba3ca2f223b5b3d47bef6be8), [`419320c`](https://github.com/nickrobison/colophon/commit/419320c1dfdf5b6e76ac1a0b160e5324b5b3af7f), [`9aaba7d`](https://github.com/nickrobison/colophon/commit/9aaba7d2b943d4f0cb5046be29b808ffb644a677)]:
  - @nickrobison/colophon@0.3.0
  - @nickrobison/colophon-forms@0.3.0
  - @nickrobison/colophon-config@0.3.0

## 0.2.2

### Patch Changes

- [#417](https://github.com/nickrobison/colophon/pull/417) [`75c4207`](https://github.com/nickrobison/colophon/commit/75c4207ff8be0012c7f9ab710309e314349ac15a) Thanks [@nickrobison](https://github.com/nickrobison)! - Add automated release pipeline: changesets for versioning and changelogs, npm trusted publishing (OIDC) from GitHub Actions with Sigstore provenance. See [#415](https://github.com/nickrobison/colophon/issues/415).
- Updated dependencies [[`75c4207`](https://github.com/nickrobison/colophon/commit/75c4207ff8be0012c7f9ab710309e314349ac15a)]:
  - @nickrobison/colophon@0.2.2
  - @nickrobison/colophon-config@0.2.2
  - @nickrobison/colophon-forms@0.2.2
