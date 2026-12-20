---
name: card
description: Use CphInquiryCard for ledger cards with expandable research notes. L1 depth, hover to L2, no nested shadows.
sources:
  - ../../src/components/Card/CphInquiryCard.tsx
  - ../../src/foundation/tokens.css
metadata:
  type: skill
  library: "@nickrobison/colophon"
  library_version: 0.1.0
---

# Colophon Card

L1 raised (hairline + shadow-l1), hover floats to L2. Detail opens on demand.

## Correct pattern

```tsx
import { CphInquiryCard } from "@nickrobison/colophon";
<CphInquiryCard
  id="KPL-041"
  title="Civic order"
  owner="Ada Mercer"
  sources={128}
  stageLabel="Synthesis"
  note="..."
  concepts={["Empiricism"]}
/>;
```

## Anti-patterns

- Do NOT nest shadows or combine heavy border + shadow + bg change (spec §5).
- Do NOT show full note at rest; expand on toggle.

## Copy overrides

Every hard-coded English string has an optional prop with the current string
as the default: `actionLabel` (a ReactNode, or a function of the expanded
state), `metaSeparator`, `sourcesSuffix`, `revisedLabel`, `noteEyebrow`, and
`openInquiryLabel`. Defaults keep the current output.
