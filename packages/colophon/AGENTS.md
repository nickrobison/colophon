# AGENTS.md — @nickrobison/colophon

This package owns the design system's foundations: tokens, depth, motion, and
the base primitives. Before building or modifying anything here, read
[`../../docs/design-principles.md`](../../docs/design-principles.md) — it is
the condensed, agent-facing version of the design specs and applies in full.

Most relevant sections for this package:

- **Color, Typography, Density modes** — tokens are named by role, never by
  color; `src/foundation/tokens.css` is the source of truth, and components
  never hard-code values.
- **Depth and layering** — the four levels (L2/L1/L0/L−1), the well, the
  named z-index tokens, and the build-time plain/printed finish.
- **Motion** — the nine verbs, shared durations and the single easing curve.
- **Checklist for every new or modified component** — run it before opening a
  PR.

Full specs live in the Zakhor Confluence space (linked from the guide).
