---
name: button
description: Use CphButton (pure react-aria) for all Colophon actions. Variants, focus ring, 44px targets.
sources:
  - ../../src/components/Button/CphButton.tsx
  - ../../src/foundation/tokens.css
metadata:
  type: skill
  library: "@nickrobison/colophon"
  library_version: 0.1.0
---

# Colophon Button

`CphButton` wraps react-aria `Button`. Variants: primary, secondary (inline outline), row (full-width list-row), text, icon, nav, destructive.

## Correct pattern

```tsx
import { CphButton } from "@nickrobison/colophon";
<CphButton variant="primary" onPress={submit}>
  New inquiry
</CphButton>;
```

## Anti-patterns

- Do NOT use native `<button>` directly; you lose press + focus + keyboard behavior.
- Do NOT make submit the loudest element on search forms (use variant="text").
- Do NOT use raw `--cph-orange` for filled surfaces with text; `primary` already uses the accessible `--cph-orange-fill` token.

## Must not do

- No Radix button. No missing aria-label on icon-only buttons.
