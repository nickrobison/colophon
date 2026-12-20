---
name: table
description: Use CphTable for dense ledger tables with expandable rows. Desktop table, mobile stacked cards.
sources:
  - ../../src/components/Table/CphTable.tsx
metadata:
  type: skill
  library: "@nickrobison/colophon"
  library_version: 0.1.0
---

# Colophon Table

Real `<table>` with expandable detail rows. Mobile: stacked cards, no horizontal scroll.

## Correct pattern

```tsx
import { CphTable } from "@nickrobison/colophon";
<CphTable rows={rows} />;
```

## Anti-patterns

- Do NOT allow horizontal scroll; stack to cards under 820px.

## Copy overrides

Every hard-coded English string has an optional prop with the current string
as the default: `expandLabel`, `collapseLabel`, the `...ColumnLabel` header
props, `noteEyebrow`, `conceptsEyebrow`, and `openInquiryLabel`. Defaults keep
the current output.
