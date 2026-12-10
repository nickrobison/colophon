---
name: sheet
description: Use CphSheet for slide-over panels anchored to an edge. Right is default; pass position for other edges.
sources:
  - ../../src/components/Sheet/CphSheet.tsx
  - ../../src/foundation/tokens.css
metadata:
  type: skill
  library: "@nickrobison/colophon"
  library_version: 0.1.0
---

# Colophon CphSheet

Use CphSheet for edge-anchored slide-over panels (notification center, filters, drawers). Default position is `"right"`. Panel renders nothing while closed; close through `onOpenChange(false)` or dismissal.

## Correct pattern

```tsx
import { CphSheet } from "@nickrobison/colophon";

<CphSheet isOpen={open} onOpenChange={setOpen}>
  Pane body
</CphSheet>;
```

## Anti-patterns

- Do NOT hand-roll scrim + fixed panel; CphSheet owns overlay/dismissal behavior via React Aria.
- Do NOT pass explicit `undefined` to optional props.

## Must not do

- No custom positioning CSS for the panel; use the `position` prop.
