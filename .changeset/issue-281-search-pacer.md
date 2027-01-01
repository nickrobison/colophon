---
"@nickrobison/colophon": minor
"@nickrobison/colophon-pdf": minor
---

Move search debouncing into core `CphSearch` using TanStack Pacer and Luxon `Duration`. `CphSearch` keeps `onQueryChange` immediate and adds `debounce` plus `onDebouncedQueryChange`; `CphPdfSearch` replaces the numeric `debounceMs` prop with `debounce: Duration` and uses the shared debounced callback.
