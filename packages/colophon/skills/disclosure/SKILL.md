---
name: disclosure
description: Use CphDisclosure for expandable sections and CphAccordion for single-expansion groups. Chevron rotates via aria-expanded; meta slot for badges.
sources:
  - ../../src/components/Disclosure/CphDisclosure.tsx
  - ../../src/components/Disclosure/CphAccordion.tsx
  - ../../src/foundation/tokens.css
metadata:
  type: skill
  library: "@nickrobison/colophon"
  library_version: 0.1.0
---

# Colophon Disclosure

Use `CphDisclosure` for one collapsible section. Use `CphAccordion` for multiple sections sharing one expanded id (single expansion by default).

## Correct pattern

```tsx
import { CphAccordion, CphDisclosure } from "@nickrobison/colophon";

<CphAccordion defaultExpandedKeys={["stage-1"]}>
  <CphDisclosure id="stage-1" title="Stage 1">
    ...
  </CphDisclosure>
  <CphDisclosure id="stage-2" title="Stage 2">
    ...
  </CphDisclosure>
</CphAccordion>;
```

## Anti-patterns

- Do NOT hand-roll aria-expanded/aria-controls on disclosure triggers.
- Do NOT add a second expansion state; CphAccordion owns group state.
- Do NOT wrap CphDisclosure children in extra collapsible containers.

## Must not do

- No custom hex colors; use tokens.
- No direct react-stately imports.
