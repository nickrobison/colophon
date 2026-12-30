---
name: badge
description: Use CphBadge for status chips and metadata IDs in Colophon apps. Correct tone roles, no decorative colors.
sources:
  - ../../src/components/Badge/Badge.tsx
  - ../../src/foundation/tokens.css
metadata:
  type: skill
  library: "@nickrobison/colophon"
  library_version: 0.1.0
---

# Colophon Badge

Use `CphBadge` for IDs, deltas, status labels. Tones map to roles: neutral=muted, orange=active/attention, sage=done/success, error=urgent. The `sage` tone name is kept for API compatibility but renders the semantic success tokens (`--cph-success*`), not decorative sage.

## Correct pattern

```tsx
import { CphBadge } from "@nickrobison/colophon";

export const StatusChips = () => (
  <>
    <CphBadge tone="sage">+8.4%</CphBadge>
    <CphBadge tone="error">3 urgent</CphBadge>
  </>
);
```

## Anti-patterns

- Do NOT use orange for decoration; orange means active/needs attention only.
- Do NOT render error with color alone — always include icon or text (spec §7).
- Do NOT use raw decorative `--cph-sage` tokens for status meaning; use the `sage` tone or `--cph-success*` tokens.

## Must not do

- No custom hex colors; use tone prop only. No Radix badge wrapper.
