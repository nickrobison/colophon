---
name: countbadge
description: Use CphCountBadge for icon-button triggers with an unread/pending count overlay.
sources:
  - ../../src/components/CountBadge/CphCountBadge.tsx
  - ../../src/foundation/tokens.css
metadata:
  type: skill
  library: "@nickrobison/colophon"
  library_version: 0.1.0
---

# Colophon CphCountBadge

Use `CphCountBadge` to wrap a trigger (icon, button) and show a count badge when count > 0. Count `0` or omitted hides badge.

## Correct pattern

```tsx
import { CphCountBadge } from "@nickrobison/colophon";

<CphCountBadge count={3}>
  <Bell />
</CphCountBadge>;
```

## Anti-patterns

- Do NOT render the badge for count 0 or undefined.
- Do NOT mutate props.

## Must not do

- No custom count styling; reuse `.cph-count-badge__value` token styles.
