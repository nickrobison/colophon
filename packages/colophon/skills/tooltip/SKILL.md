---
name: tooltip
description: Use CphTooltip to describe icon-only and abbreviated controls in Colophon apps. Hover and keyboard focus open it; content is never interactive.
sources:
  - ../../src/components/Tooltip/CphTooltip.tsx
  - ../../src/foundation/tokens.css
metadata:
  type: skill
  library: "@nickrobison/colophon"
  library_version: 0.1.0
---

# Colophon Tooltip

Use `CphTooltip` for a short, non-interactive description of a trigger — icon-only buttons, toolbar controls, abbreviated labels. One plain-text sentence. Hover and keyboard focus open the bubble; hover-out and Escape dismiss it.

## Correct pattern

```tsx
import { CphButton, CphTooltip } from "@nickrobison/colophon";

export const ExplorerButton = () => (
  <CphTooltip content="Open the graph explorer">
    <CphButton variant="icon" aria-label="Graph explorer">
      <span aria-hidden>◎</span>
    </CphButton>
  </CphTooltip>
);
```

## Anti-patterns

- Do NOT put buttons, links, or other focusable content in `content`; the tooltip is non-modal and must not trap focus.
- Do NOT use a tooltip for information that must be reachable without a mouse; use visible text or `aria-label` instead.
- Do NOT rely on a tooltip for error messages or validation feedback.

## Must not do

- No Radix tooltip wrapper; `CphTooltip` wraps React Aria `TooltipTrigger` / `Tooltip`.
- Trigger must be a React Aria focusable component (for example `CphButton`), not a bare DOM element.
- No custom hex colors or one-off spacing; bubble styling lives in `components.css`.
