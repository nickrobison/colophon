---
name: table
description: Use CphInquiryRegister for dense ledger tables with expandable rows. Desktop table, mobile stacked cards.
sources:
  - ../../src/components/Table/CphInquiryRegister.tsx
metadata:
  type: skill
  library: "@nickrobison/colophon"
  library_version: 0.1.0
---

# Colophon Table

Real `<table>` with expandable detail rows. Mobile: stacked cards, no horizontal scroll.

## Correct pattern

```tsx
import { CphInquiryRegister } from "@nickrobison/colophon";
<CphInquiryRegister rows={rows} />;
```

## Anti-patterns

- Do NOT allow horizontal scroll; stack to cards under 820px.
- Do NOT render rows with a manual `.map`; `CphInquiryRegister` uses a React
  Aria `Table` collection with dynamic `TableBody` items.

## Copy overrides

Every hard-coded English string has an optional prop with the current string
as the default: `expandLabel`, `collapseLabel`, the `...ColumnLabel` header
props, `noteEyebrow`, `conceptsEyebrow`, and `openInquiryLabel`. Defaults keep
the current output.
