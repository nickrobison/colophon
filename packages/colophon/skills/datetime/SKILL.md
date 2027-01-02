---
name: datetime
description: "Use Colophon date/time primitives and Luxon helpers: typed CphDateTime/CphDuration/CphDateRange, clocks, calendars, guarded parsers, and RAC bridge functions."
sources:
  - ../../src/datetime/index.ts
  - ../../src/datetime/types.ts
  - ../../src/datetime/construct.ts
  - ../../src/datetime/calendar.ts
  - ../../src/datetime/rac.ts
  - ../../src/components/Clock/CphAnalogClock.tsx
  - ../../src/components/Clock/CphDigitalClock.tsx
  - ../../src/components/Calendar/CphCalendar.tsx
  - ../../src/components/Calendar/CphRangeCalendar.tsx
metadata:
  type: skill
  library: "@nickrobison/colophon"
  library_version: 0.3.0
---

# Colophon Date and Time

Use Luxon-based `CphDateTime` (`DateTime<true>`), `CphDuration`
(`Duration<true>`), and `CphDateRange` values instead of raw strings or
numbers. Use `parseIsoDate`, `dateTimeFromObject`, `durationFromMillis`, and
the RAC bridge helpers at boundaries.

## Correct pattern

```tsx
import {
  CphCalendar,
  dateTimeFromObject,
  toIsoDate,
  type CphDateTime,
} from "@nickrobison/colophon";

const selected: CphDateTime = dateTimeFromObject({ year: 2026, month: 5, day: 10 });

export function DatePanel() {
  return <CphCalendar value={selected} onChange={(next) => console.log(toIsoDate(next))} />;
}
```

## Rules

- Date-only values are `CphDateTime` normalized to `startOf("day")`.
- `CphDateRange` is inclusive `{ start, end }`, not Luxon's half-open `Interval`.
- Clocks own their live timer and option rows; pass `value` only for a
  controlled snapshot.
- Calendars use RAC keyboard navigation; do not add custom key handlers.
- Convert RAC values with `toRacDate`/`fromRacDate` and
  `toRacDateTime`/`fromRacTime`, including non-Gregorian calendars.
- Durations must be finite and non-negative; negative or non-finite values
  throw.

## Anti-patterns

- Do not pass raw ISO strings or numbers as date values.
- Do not pass invalid Luxon values typed as `CphDateTime`.
- Do not duplicate calendar navigation logic outside RAC primitives.
