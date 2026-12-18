---
name: collapsiblesidebar
description: Use CphCollapsibleSidebar for a collapsible rail sidebar. Collapsed collapses the root width to a rail and hides panel content via the React Aria DisclosurePanel.
sources:
  - ../../src/components/CollapsibleSidebar/CollapsibleSidebar.tsx
  - ../../src/components.css
metadata:
  type: skill
  library: "@nickrobison/colophon"
  library_version: 0.1.0
---

# Colophon CphCollapsibleSidebar

Use `CphCollapsibleSidebar` for a collapsible sidebar or pane that collapses to a rail. The header and actions slots stay in the trigger; children are hidden while collapsed. Prefer `defaultCollapsed`/`onCollapsedChange` for uncontrolled use and `collapsed`/`onCollapsedChange` for controlled use.

## Correct pattern

```tsx
import { CphCollapsibleSidebar } from "@nickrobison/colophon";

<CphCollapsibleSidebar header="Workspace" actions={<span>3 items</span>}>
  <div>Content</div>
</CphCollapsibleSidebar>;
```

## Controlled pattern

```tsx
const [collapsed, setCollapsed] = useState(false);

<CphCollapsibleSidebar header="Workspace" collapsed={collapsed} onCollapsedChange={setCollapsed}>
  <div>Content</div>
</CphCollapsibleSidebar>;
```

## Anti-patterns

- Do NOT hand-roll aria-expanded/aria-controls on the trigger; React Aria wires them.
- Do NOT move the header out of the trigger; the header stays visible in both states.
- Do NOT pass explicit `undefined` to optional props.

## Must not do

- No custom positioning CSS for the collapse; use the `.cph-collapsible-sidebar` and `.cph-collapsible-sidebar--collapsed` token styles in `src/components.css`.
