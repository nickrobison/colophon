# AGENTS.md — @nickrobison/colophon-table

Before building or modifying anything here, read
[`../../docs/design-principles.md`](../../docs/design-principles.md), the
condensed design guidelines.

Most relevant section: **Data tables** — "a table is for comparison, not
reading one row at a time."

- Row heights 44/36/28px (Comfortable/Compact/Dense); the 12px type floor
  holds in every mode — shrink padding and line-height, never type size.
- Hairline dividers only, no zebra or cell borders; header not sticky on
  vertical scroll, leftmost column pinned on horizontal scroll; monospace
  small-caps headers; numeric columns right-aligned with tabular figures.
- Status as inline chips, never full-cell fills; hover tint vs selected
  accent-left-border must stay distinct.
- One sort column; row expansion one-at-a-time as an L−1 well (Disclose
  motion, serif detail content); aggregates opt-in on a sticky L1 summary row.
- Empty/loading/pagination states per the spec (skeleton rows, paged
  controls, never infinite scroll); mobile collapses to stacked cards.

The TanStack components here are the deliberate exception to the RAC
`items`-prop rule in the root AGENTS.md.
