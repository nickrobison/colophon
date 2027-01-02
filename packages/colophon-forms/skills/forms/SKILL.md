---
name: forms
description: Build Colophon forms with CphForm, useCphField, CphField, raw validators, and debounced autosave.
sources:
  - ../../src/components/DateField/CphDateField.tsx
  - ../../src/components/DatePicker/CphDatePicker.tsx
  - ../../src/components/DateRangePicker/CphDateRangePicker.tsx
  - ../../src/components/TimeField/CphTimeField.tsx
  - ../../src/components/DateTimeSection/CphDateTimeSection.tsx
  - ../../src/components/Form/CphForm.tsx
  - ../../src/components/Form/useCphForm.ts
  - ../../src/components/Form/useCphField.ts
  - ../../src/components/Form/useCphAutosave.ts
  - ../../src/components/Field/CphField.tsx
  - ../../src/validation/validators.ts
metadata:
  type: skill
  library: "@nickrobison/colophon-forms"
  library_version: 0.1.0
---

# Colophon Forms

`CphForm` wires TanStack Form with the error summary, save indicator, and form
actions. Bind fields with `useCphField` and spread its props onto `CphField`.

## Correct pattern

```tsx
import {
  CphField,
  CphForm,
  required,
  useCphField,
  type CphFormApi,
} from "@nickrobison/colophon-forms";

function TitleField({ form }: Readonly<{ form: CphFormApi<{ title: string }> }>) {
  const title = useCphField(form, "title", {
    validators: [required("Give the inquiry a title.")],
  });
  return <CphField {...title.props} label="Inquiry title" />;
}

<CphForm<{ title: string }>
  defaultValues={{ title: "" }}
  onSubmit={(values) => save(values)}
  autosave={{ onSave: (values) => save(values) }}
>
  {(form) => <TitleField form={form} />}
</CphForm>;
```

## Validation

Use the raw validators from the package (`required`, `email`, `range`,
`minLength`); `useCphField` wraps them in `toValidator` automatically.
Validation runs on blur and on submit by default; pass
`validateOn: "change"` to validate as the user types. Wrap a validator in
`toValidator` manually only when wiring `form.Field` directly. `CphForm`
accepts `validators` (`onChange`/`onBlur`/`onSubmit`) and a `schema` for any
Standard Schema on submit. Field ids follow `<name>-field` so summary links
resolve by default.

## Autosave

Pass `autosave={{ onSave }}` to `CphForm`: writes are debounced (650 ms),
serialized, and coalesced to the latest values; rejection shows the error save
state. Add `explicitSave` to suppress autosave for a manual-save form. For an
inline autosave card, add `hideErrorSummary`, `hideActions`, and
`hideSaveIndicator`, then render `CphSaveIndicator` from the second render-prop
argument: `{(form, { autosave }) => ...}`. Use `useCphForm` / `useCphAutosave`
directly for other custom compositions.

## Date and time

Date values are Luxon `CphDateTime` (`DateTime<true>`), not RAC `DateValue`
or ISO strings. Use `dateTimeFromObject`, `parseIsoDate`, or
`parseIsoDateTime` at boundaries. `CphDateField`, `CphDatePicker`,
`CphDateRangePicker`, and `CphTimeField` can be bound with `useCphField`.

- `CphDateRange` is an inclusive `{ start, end }` pair. Partial user typing
  stays inside RAC segments; `onChange` only emits complete Luxon ranges or
  `null`.
- `dateRange(start)` now compares `CphDateTime` calendar dates, not strings.
- `CphTimeField` edits time of day while preserving the Luxon date and zone.
- `CphDateRangePicker` uses `startName`/`endName` for HTML form fields; it
  does not accept `name`.

## Import order

Import `@nickrobison/colophon/foundation.css`, then
`@nickrobison/colophon/components.css`, then
`@nickrobison/colophon-forms/components.css`.

## Anti-patterns

- Do NOT pass TanStack context-object validators to `useCphField`; pass raw
  Colophon validators.
- Do NOT render `CphSaveIndicator` separately inside `CphForm`; it is wired
  automatically.
- Do NOT import from `react-aria` or `react-stately` directly; use
  `react-aria-components` or the package's components.
