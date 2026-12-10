---
name: sheet
description: Use CphSheet for right slide-over panels anchored to the viewport edge. Owns overlay and dismissal via React Aria.
sources:
  - ../../src/components/Sheet/CphSheet.tsx
  - ../../src/foundation/tokens.css
metadata:
  type: skill
  library: "@nickrobison/colophon"
  library_version: 0.1.0
---

# Colophon CphSheet

Use `CphSheet` for right slide-over panels (notification center, filters, drawers). The panel renders nothing while closed; close through `onOpenChange(false)` or dismissal.

## Correct pattern

```tsx
import { CphSheet } from "@nickrobison/colophon";

<CphSheet isOpen>Pane body</CphSheet>;
```

## Anti-patterns

- Do NOT hand-roll the overlay, scrim, or panel positioning; CphSheet composes the React Aria Sheet primitives.
- Do NOT pass explicit `undefined` to optional props.

## Must not do

- No custom positioning CSS for the panel; reuse the `.cph-sheet` and `.cph-sheet--right` token styles.
