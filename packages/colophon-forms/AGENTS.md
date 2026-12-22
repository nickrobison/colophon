# AGENTS.md — @nickrobison/colophon-forms

Before building or modifying anything here, read
[`../../docs/design-principles.md`](../../docs/design-principles.md), the
condensed design guidelines.

Most relevant section: **Forms** — "a form is a conversation, not an
interrogation."

- Reading order: label above field, help below the label, error below the
  field — every time. Never placeholder-as-label.
- Inputs stay L0 flat; focus is the orange accent plus a visible focus ring;
  errors use the error red with an icon and a specific message. No per-field
  green checkmarks.
- Validate on blur (format/presence), on submit (required/cross-field); error
  summary for long forms; never clear what the person typed.
- Save model matches the stakes: autosave with a quiet inline Acknowledge for
  low-stakes/inline edits, explicit Save plus unsaved-changes confirmation for
  consequential forms. Never silent saving.
- Also apply the **Accessibility** and **Motion** sections (field messages are
  Present at the fast duration).
