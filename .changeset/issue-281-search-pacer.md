---
"@nickrobison/colophon": minor
"@nickrobison/colophon-pdf": minor
---

Move search debouncing into core `CphSearch` using TanStack Pacer and Luxon `Duration`. `CphSearch` keeps `onQueryChange` immediate and adds `debounce`, `onDebouncedQueryChange`, and a ref handle to reschedule the debounced query after external search options change. Empty queries clear immediately and cancel pending work, and the initial query does not fire on mount. `CphPdfSearch` replaces the numeric `debounceMs` prop with `debounce: Duration`, uses the shared debounced callback, and runs option changes through the same debounce.
