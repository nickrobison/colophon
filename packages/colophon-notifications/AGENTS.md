# AGENTS.md — @nickrobison/colophon-notifications

Before building or modifying anything here, read
[`../../docs/design-principles.md`](../../docs/design-principles.md), the
condensed design guidelines.

Most relevant sections for this package:

- **Motion** — notifications use the named verbs: Present/Dismiss for
  banners and inline messages (fade, exit one step faster), Acknowledge for
  quiet autosave confirmations (fade in, ~2s hold, fade out — no toast, no
  modal). Status like "Saved" is announced through a live region, not
  conveyed by the animation.
- **Depth** — floating notifications sit at L2; they render in a portal and
  use the `--cph-z-*` stacking tokens, never arbitrary z-index.
- **Color** — errors share the error red with an icon and plain text; small
  doses, never large fills; never color alone.
- Nothing here may delay input or focus, and every animation respects
  reduced motion.
