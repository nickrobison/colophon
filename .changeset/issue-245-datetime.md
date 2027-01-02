---
"@nickrobison/colophon": minor
"@nickrobison/colophon-forms": minor
"@nickrobison/colophon-notifications": minor
---

Add Luxon date/time support across Colophon.

Adds typed `CphDateTime`, `CphDuration`, `CphDateRange`, `CphInterval`, and
guarded parser/factory helpers in `@nickrobison/colophon`, plus Analog clock,
Digital clock, Calendar, and Range calendar components.

Migrates `CphDateField` and the `dateRange` validator to Luxon, adds
`CphDatePicker`, `CphDateRangePicker`, `CphTimeField`, and a Figma-parity
`CphDateTimeSection` in `@nickrobison/colophon-forms`.

Migrates notification durations from raw milliseconds to Luxon `Duration`.

Breaking changes:

- `CphDateField` values are now `CphDateTime | null` instead of React Aria
  `DateValue`.
- `dateRange` accepts and returns `CphDateTime`, not ISO date strings.
- `notify` durations accept `CphDuration | "manual"` instead of numbers.
