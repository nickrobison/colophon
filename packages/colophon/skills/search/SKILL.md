---
name: search
description: Use CphSearch for search with placeholder and live results. Never the loudest element.
sources:
  - ../../src/components/Search/CphSearch.tsx
  - ../../src/components/Search/CphSearchResults.tsx
metadata:
  type: skill
  library: "@nickrobison/colophon"
  library_version: 0.1.0
---

# Colophon Search

Visible placeholder required (e.g. "Search concepts, sources, people…"). Submit never loudest.

## Correct pattern

```tsx
import { CphSearch } from "@nickrobison/colophon";

<CphSearch placeholder="Search concepts, sources, people…" onSubmit={run} />;
```

## Debounce

`onQueryChange` fires on every keystroke. For search work, pass
`onDebouncedQueryChange`; `CphSearch` debounces it with TanStack Pacer after a
Luxon `Duration` (default 150ms, zero disables). Clearing the query fires
immediately and cancels a pending call. The initial query does not fire on
mount; call `ref.scheduleDebouncedQueryChange()` for an initial programmatic
search or after external search options change.

```tsx
import { CphSearch } from "@nickrobison/colophon";
import { Duration } from "luxon";

<CphSearch
  debounce={Duration.fromMillis(200)}
  onQueryChange={setQuery}
  onDebouncedQueryChange={(value) => search(value)}
/>;
```

## Results

`CphSearch` renders attached results when `query` + `status` are set and
`results` are provided. `CphSearchResults` is the pure list for external
placement. Count is a polite live region. Empty query hides results.

## Do not

- Do not add PDF/document logic to core. Consumers own query + search work.
- Do not reintroduce the built-in shortcut button. Clear is explicit.
- Do not hand-roll the result list markup; `CphSearchResults` renders through a
  React Aria `GridList` collection using `items` (the result buttons stay
  interactive inside grid cells, so do not collapse them into `ListBoxItem`
  options).
