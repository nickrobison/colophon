# @nickrobison/colophon-forms

Colophon forms — labeled fields with focus + error states (red + icon + text).

## Status: in development (unreleased)

This package implements labeled text fields, textareas, choice controls,
selects, date fields, tabs, form sections, field rows, step indicators, error
summaries, save indicators, and form actions on top of React Aria Components
and TanStack Form. It is not yet released; APIs may still change before the
first publish.

## Peer dependency

This package peer-depends on `@nickrobison/colophon` for its design tokens and
shared primitives. Import the base styles and the forms component layer:

```ts
import "@nickrobison/colophon/foundation.css";
import "@nickrobison/colophon/components.css";
import "@nickrobison/colophon-forms/components.css";
```

The forms stylesheet declares the canonical cascade layer order, references
`@nickrobison/colophon/theme.css`, and scans only its own source via `@source`
so package-local Tailwind utilities survive published builds regardless of CSS
import order.

Install with the base package and React peers:

```sh
pnpm add @nickrobison/colophon-forms @nickrobison/colophon react react-dom
```

## Quickstart

`CphForm` wires TanStack Form, the error summary, the save indicator, and the
form actions. Bind each input with `useCphField`, which adapts Colophon
validators and spreads the props onto `CphField`.

```tsx
import {
  CphField,
  CphForm,
  email,
  required,
  useCphField,
  type CphFormApi,
} from "@nickrobison/colophon-forms";

interface Inquiry {
  title: string;
  contact: string;
}

function TitleField({ form }: Readonly<{ form: CphFormApi<Inquiry> }>) {
  const title = useCphField(form, "title", {
    validators: [required("Give the inquiry a title.")],
  });
  return <CphField {...title.props} label="Inquiry title" marker="required" />;
}

function ContactField({ form }: Readonly<{ form: CphFormApi<Inquiry> }>) {
  const contact = useCphField(form, "contact", {
    validators: [required(), email("Contact needs an email address.")],
  });
  return <CphField {...contact.props} label="Contact email" />;
}

function InquiryForm() {
  return (
    <CphForm<Inquiry>
      defaultValues={{ title: "", contact: "" }}
      onSubmit={(values) => console.log(values)}
    >
      {(form) => (
        <>
          <TitleField form={form} />
          <ContactField form={form} />
        </>
      )}
    </CphForm>
  );
}
```

`useCphField` wraps raw Colophon validators (`required`, `email`, `range`,
`minLength`) automatically and validates on blur and on submit by default;
pass `validateOn: "change"` for change-time validation. `CphForm` also accepts
`validators` (`onChange`, `onBlur`, `onSubmit`, `onSubmitAsync`) and a `schema`
for any Standard Schema (such as Zod), applied on submit. Field ids follow the
`<name>-field` convention so error-summary links resolve without configuration.
Use `useCphForm` directly when building a custom form layout around the same
TanStack wiring.

## Autosave

Pass `autosave={{ onSave }}` to `CphForm` to debounce edits and persist them.
Saves are serialized, pending edits coalesce to the latest values, and a
rejected save surfaces as the `"error"` state in the save indicator.

```tsx
<CphForm<Inquiry>
  defaultValues={{ title: "", contact: "" }}
  onSubmit={saveInquiry}
  autosave={{ onSave: (values) => saveInquiry(values) }}
>
  {(form) => <TitleField form={form} />}
</CphForm>
```

Pair autosave with `explicitSave` for a manual-save form, or use
`useCphAutosave({ form, onSave, enabled })` directly with `CphSaveIndicator` in
a custom composition.

For an inline autosave card (no form footer actions), set `hideErrorSummary`,
`hideActions`, and `hideSaveIndicator` and render your own `CphSaveIndicator`
from the second render-prop argument:

```tsx
<CphForm<Preferences>
  defaultValues={preferences}
  onSubmit={() => undefined}
  autosave={{ onSave: savePreferences }}
  hideErrorSummary
  hideActions
  hideSaveIndicator
>
  {(form, { autosave }) => (
    <header>
      <h3>Index preferences</h3>
      <CphSaveIndicator state={autosave.state} />
    </header>
    <InlineFields form={form} />
  )}
</CphForm>
```

## Components

`CphField`, `CphTextarea`, `CphCheckbox`, `CphCheckboxGroup`, `CphRadio`,
`CphSelect`, `CphDateField`, `CphDatePicker`, `CphDateRangePicker`,
`CphTimeField`, `CphDateTimeSection`, `CphTabs`, `CphForm`, `CphFormSection`,
`CphFieldRow`, `CphStepIndicator`, `CphErrorSummary`, `CphSaveIndicator`, and
`CphFormActions`.

Date and time fields use Luxon `CphDateTime` (`DateTime<true>`) for date
values and `CphDateRange` for inclusive ranges. `CphDateField`,
`CphDatePicker`, `CphDateRangePicker`, and `CphTimeField` accept standard
field props and can be spread from `useCphField`. `dateRange` now takes and
returns `CphDateTime` values; use `dateTimeFromObject` or `parseIsoDate` at
boundaries instead of ISO strings. `CphTimeField` edits time of day while
preserving the Luxon date and zone; its hidden form value is `HH:mm:ss`.
`CphDateRangePicker` exposes `startName` and `endName` for HTML forms, not
`name`.

`CphCheckbox` accepts a `description` for quiet explanatory copy under the
label (clickable with the control and included in its accessible description)
and `help` for a short hint rendered below the control. Both are announced via
`aria-describedby`; neither becomes part of the checkbox name. Use
`CphCheckboxGroup` to group related checkboxes under a group label, with
shared help or error text and group-level `isDisabled`, `isReadOnly`, and
invalid state. The group's `help` is its description (announced with the
group via `aria-describedby`, not part of any checkbox's accessible name);
use a checkbox's `description` for per-checkbox copy.

## Storybook

Interactive examples for every component and interaction state live in the
package Storybook (port 6006):

```sh
pnpm --filter @nickrobison/colophon-forms storybook
```

## Scripts

| Script               | Purpose                                               |
| -------------------- | ----------------------------------------------------- |
| `build`              | Type-check, then bundle the library with Vite.        |
| `lint`               | `tsc --noEmit` against the package tsconfig.          |
| `test`               | Vitest with V8 coverage.                              |
| `storybook`          | Storybook dev server on port 6006.                    |
| `build-storybook`    | Static Storybook build.                               |
| `test-storybook`     | Run story interaction + a11y tests (Firefox, WebKit). |
| `test:e2e`           | Playwright end-to-end suite.                          |
| `playwright:install` | Install Firefox + WebKit browsers.                    |

## Conventions

Built on `react-aria-components` and TanStack Form — do not import directly
from `react-aria` or `react-stately`. Format with the repository's Oxfmt
configuration. Run the workspace gates before submitting:
`pnpm run format:check`, `pnpm run lint`, `pnpm run test`, `pnpm run build`.

## License

MIT
