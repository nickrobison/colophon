# Colophon Design Principles

Condensed, agent-facing guidelines for building new components or modifying
existing ones. Sources are the design specs in the Zakhor Confluence space
(links at the end); this file is the quick reference, not a replacement. When
this file and a spec disagree, the spec wins — fix this file.

## 1. The system in one sentence

**A working scholar's ledger: calm, dense, typographic, where color is a
signal rather than decoration.**

| Layer      | Covers                                            | Across apps                |
| ---------- | ------------------------------------------------- | -------------------------- |
| Principles | Philosophy and rules of thumb                     | Fixed                      |
| Tokens     | Color roles, type, spacing/density, depth, motion | Fixed                      |
| Components | Tables, filters, forms, navigation, tiles, charts | Look fixed; content varies |
| Patterns   | How an app arranges components for its main job   | Varies per app             |

Always present: serif + monospace pairing, hairline borders, cream/orange
palette, the depth levels. Optional signature touches (roman numerals on stat
tiles, monospace IDs, italic secondary lines, field-note callouts) are opt-in
per app. Research vocabulary (case, accession, inquiry) belongs to the
Knowledge Graph app, not the system.

## 2. Core principles

1. **Type carries the personality.** Serif (Newsreader) for headings and
   content. Monospace (IBM Plex Mono) only for metadata: IDs, dates, status
   labels. Inter for dense table text where serif gets hard to scan.
2. **Quiet neutrals, one loud color.** Orange means "active or needs
   attention." Green means done. Red means error or urgent. Nothing else gets
   a color.
3. **Dense but layered, adjustable.** At rest show a title, one key fact, and
   a status; detail opens on demand. One primary thing per screen area.
4. **Structure over ornament.** Hairline borders, strict grid, no heavy
   effects.
5. **Desktop first, phone adapts.** Nothing wider than the viewport at any
   size; no page-level horizontal scroll.
6. **Data visualization follows the same rules** (see Charts).
7. **Accessible by default.** WCAG AA everywhere, both themes.

## 3. Color

Tokens are named by role, never by color, and every role has a light and a
dark value. Use `packages/colophon/src/foundation/tokens.css` as the source of
truth; never hard-code a hex value in a component.

Severity ladder: gray (to do) → orange (active/needs attention) → red
(error/urgent) → green (done). Status colors need dark-tuned values, not the
same hex reused in dark mode.

Semantic status tokens are separate from decorative palette tokens:

- Success/done uses `--cph-success` (foreground/solid), `--cph-success-soft`
  (surface tint), `--cph-success-border` (hairline/border), and
  `--cph-success-dot` (status dot). All have light and dark values tuned for
  WCAG AA text contrast and 3:1 non-text contrast. The legacy `cph-done*`
  utilities alias this success role.
- Warning and error already have dedicated semantic ramps (`--cph-warning*`,
  `--cph-error*`). Info/active shares accent orange; there is no separate info
  token because both mean "active or needs attention".
- `--cph-sage` and `--cph-sage-soft` are decorative, muted green tokens for
  charts, intensity ramps, and non-status accents. Never use raw sage for
  status meaning.

Figma palette alignment:

- Base surfaces, ink, lines, accent, error, and decorative sage values follow
  the Figma palette. `--cph-orange` stays the exact Figma terracotta for
  accents, icons, focus rings, and lines.
- Text on an orange surface uses `--cph-orange-fill` and `--cph-on-accent`
  (`--cph-white` also tracks the inverse surface per theme). `--cph-orange-fill`
  keeps the Figma orange hue but is shaded just enough to hold 4.5:1 with
  on-accent text in both themes; `--cph-orange-dark` is the hover/pressed fill.
- Muted metadata (`--cph-ink-faint`) and dark-theme sidebar metadata are
  intentionally darker/lighter than the raw Figma values so normal-size text
  clears 4.5:1 on paper, raised paper, and graphite.

Error/urgent red rules:

- A separate red, not a deeper orange — two oranges are hard to tell apart,
  especially for color-blind users.
- Small doses only: an icon, text, a left border, a tinted chip. Never a
  large fill.
- Always paired with an icon or word; never color alone (red/green is the
  classic color-blind pair).
- Error messages sit next to the field they refer to, with an icon and plain
  text.
- Destructive actions (delete) use the same red.

## 4. Typography

- **Newsreader (serif):** headings, titles, body content, stat numerals;
  italic for secondary lines.
- **IBM Plex Mono:** metadata only — IDs, timestamps, footers, status labels,
  table column headers.
- **Inter:** dense table/data text where serif is hard to scan.
- Minimum 12px in every density mode. No small, pale, letter-spaced all-caps
  text for anything a user needs to read.

## 5. Density modes

Modes (Comfortable, Compact, Dense) are named settings that scale spacing and
row height **and** change how much supporting detail is shown:

- **Comfortable:** full detail — supporting descriptions, legends, concept
  chips, metadata, ornaments, and rich context panels.
- **Compact:** summary plus primary content. Supporting prose, card concept
  chips, signal ornaments, panel descriptions, page descriptions, and sidebar
  field notes are omitted. Narrative panels are replaced by a compact summary.
- **Dense:** summary-first data view. Primary values, status, and actions stay;
  rich visual/narrative panels and secondary metadata (owner/source meta,
  progress graphics, timestamps, eyebrows, counts/ranks) are omitted, and
  registers render their table view.

Ownership: components own their built-in content policy. They read the
nearest density context and conditionally render secondary slots rather than
hiding them in CSS; `[data-density]` rules adjust layout and spacing only.
App-level composition (summary strips, whole panels, default register views)
uses `useCphDensity()` in the app. Under `CphConfigProvider`, the `core` domain
owns density defaults and preferences, including storage hydration and
persistence; `CphProvider` falls back to local state without a config provider,
and components outside a provider render comfortable. A
`CphConfigOverride domain="core"` affects resolved config above a
`CphProvider`; to scope density inside a provider, nest another provider.
Table density remains a separate `table` domain preference.

Between modes, never change: visual hierarchy, minimum text size (12px),
contrast, focus rings. Omission removes secondary detail only — never the
label or status needed to understand a primary value, and never the action
needed to proceed. Density never changes motion timing, depth levels, or
shadow strength.

## 6. Depth and layering

Depth encodes meaning on one axis: toward the reader is action, into the page
is detail. Never decorative.

| Level | Name            | Used for                                                                      |
| ----- | --------------- | ----------------------------------------------------------------------------- |
| L2    | Floating        | Nav, menus, tooltips, dialogs, overlaying side panel                          |
| L1    | Raised          | Cards, stat tiles, selected toggle, sticky summary row                        |
| L0    | Flat (the rail) | Page, rows, lists, chart plot area, form inputs                               |
| L−1   | Recessed (well) | Expanded row detail, accordions, nested records, source excerpts, code blocks |

Rules:

- Light-mode shadows are warm brown-gray at low opacity, always falling
  straight down. Dark-mode elevation comes from lighter surfaces, not shadows.
- No nested shadows. Never combine a heavy border, a shadow, and a background
  change on one element. Pressed state drops one level.
- A **well** is the only negative level: no wells inside wells, content inside
  is flat and separated by hairlines. It opens directly below its parent row,
  full rail width, tinted from the surface it sits in (never the accent).
  The parent row stays on the rail with its chevron and expanded state —
  depth is never the only signal.
- What does **not** belong in a well: the primary content, whole page
  regions, anything actionable (that is L1/L2), floating surfaces.
- Stacking uses named tokens only — no arbitrary z-index: sticky 10, dock 20,
  popover 30, modal 40, tooltip 50. Popovers, modals, and tooltips render in
  a portal. A well never creates a stacking context at rest.
- The printed finish (grain, letterpress, etched rules) is a **build-time**
  setting, default `plain`; both builds ship the same four depth levels and
  all structure must read identically with every material effect off.

## 7. Motion

**Motion explains a change; it never decorates.** Name the verb in designs and
tickets ("this row Discloses"), not the effect.

Durations (hard cap 300ms): instant 0ms (focus), fast ~120ms (hover, fades,
tooltips, field messages), base ~200ms (disclose, move, dialogs), slow ~300ms
(dock). One easing curve (ease-out) everywhere; Track is 1:1 with no easing.
Exits run one duration step faster than the matching enter. In Disclose, the
container grows first and content fades in just behind it (trail ~30%).

The nine verbs:

| Verb                | Used for                                                      |
| ------------------- | ------------------------------------------------------------- |
| Present / Dismiss   | Menus, dialogs, tooltips, inline messages (fade; exit faster) |
| Disclose / Collapse | Row expansion, accordions (size, then content)                |
| Dock / Undock       | Side panel, bottom sheet (from its edge, slowest)             |
| Move                | A few elements change position (layout transition)            |
| Replace             | Sort, filter, pagination, route change (crossfade region)     |
| Rescale             | Chart axis/bar changes; numbers swap, never count up          |
| Acknowledge         | "Saved" autosave state (fade in, ~2s hold, fade out)          |
| Track               | Dragging, hover guide line (1:1 with pointer)                 |
| Pulse               | Skeleton loading only — the only loop in the system           |

What never moves: springs, overshoot, bounce, scale pops, parallax, stagger,
counting-up numbers, entrance animation on first render, anything that delays
input/focus/data, translations beyond 16px (except docked surfaces from their
own edge), anything near three flashes per second. Only opacity, translate,
and size/layout animate; hover/press may transition color, border, and depth
at the fast duration. Never scale, rotate, or blur.

Reduced motion (`prefers-reduced-motion`) is a designed state: remove
transforms and layout movement, keep fades capped at the fast duration, Pulse
becomes a static skeleton, Track still follows the pointer. Focus is never
animated; focus moves at the start of an enter and returns at the start of an
exit. Mid-exit elements are inert and hidden from assistive technology.
Anything motion communicates is also announced without motion (live region).

## 8. Accessibility (WCAG AA)

- Text contrast at least 4.5:1 (3:1 for large text) in light **and** dark
  mode. Check small monospace metadata and white text on orange.
- Controls and graph elements at least 3:1 against their background.
- Visible focus ring on everything interactive; full keyboard access.
- Never color alone for meaning — pair with an icon, word, label, or shape.
- Touch targets at least 44px on phones.
- Charts need a text-equivalent summary for screen readers.
- Contrast must pass with the finish set to plain; effects never count toward
  contrast.

## 9. Forms

**A form is a conversation, not an interrogation.**

- Reading order, every time: label above field, help text below the label,
  error below the field. Labels are always visible; never placeholder-as-label.
- Mark the minority: "(optional)" tags, or asterisk + one "\* required" legend
  per form — never both conventions on one form. Placeholders show an example
  of valid input, not instructions.
- Group with spacing plus a small-caps monospace section label, not bordered
  boxes. Single column on desktop by default; two columns only for short,
  clearly paired fields. Cap field width to the expected answer. Mobile is
  always single column, 44px targets.
- Inputs are L0 flat at rest; focus switches the border to the orange accent
  plus a visible focus ring (never removed); error switches to the error red.
  No green checkmarks per field — confirmation belongs to the save receipt.
- Validate on blur (format, presence); cross-field and required checks on
  submit. Long forms show an error summary ("3 fields need attention") that
  links to each field. Never clear what the person typed when erroring.
- Save model matches the stakes: inline edits and short low-stakes forms
  autosave with a quiet inline Acknowledge ("Saved", ~2s, no toast); long or
  consequential forms use an explicit Save and confirm before discarding
  unsaved changes. Autosave is never silent.

## 10. Data tables

**A table is for comparison, not reading one row at a time.** Density is the
point; judge every decision against "does this cost vertical space without
adding scannable information".

Row heights: Comfortable 44px (touch), Compact 36px (default), Dense 28px —
padding and line-height shrink, never the 12px type floor.

- Hairline row dividers only. No zebra striping, no cell borders, no filled
  header background. The grid reads as rules on a ledger page.
- Header row is **not** sticky on vertical scroll; the leftmost identifying
  column **is** pinned on horizontal scroll. Column headers: monospace, small
  caps, muted gray.
- Numbers right-aligned with tabular figures; text left-aligned, truncates
  with ellipsis (full value on hover or in the expanded row). Alignment never
  changes based on content.
- Status values are small inline chips, never full-cell background fills.
- Hover = barely-there tint; selected = accent left border + slightly
  stronger tint, distinct from hover.
- One sort column at a time, arrow glyph only on the active column. Filtering
  lives above the table, not in the header.
- Row expansion: one row open at a time, expanded content in serif body type,
  Disclose motion. Expanded detail opens as a well (L−1).
- Aggregates are opt-in: a toggle reveals a sticky L1 summary row with bold
  monospace numerals; aggregates reflect active filters ("of 128 total").
- Empty state: a short sentence plus at most one action, no illustration.
  Loading: skeleton rows matching the current density, not a spinner.
  Pagination at the bottom (never infinite scroll — it breaks aggregates and
  the back button).
- Mobile: the table becomes stacked cards at a single Comfortable-equivalent
  spacing; sort/filter move into a sheet.

## 11. Charts

**A chart answers one question clearly.** Structure over ornament: minimal
gridlines, no 3D, no gradients, no shadows on chart elements. Hover reveals
exact values; click drills into detail — the same "click to expand" meaning as
tables.

- **Category color is a separate system from status color.** Series use the
  qualitative "Ledger Ink" palette (deep ink blue, muted teal, warm ochre,
  dusty plum — 4 slots; grayscale steps beyond). Never reuse orange/green/red
  as series colors. Orange highlights one emphasized/selected series only;
  the others dim to a lighter tint of their own color, not gray.
- Pair color with a second cue (dash pattern, direct end-of-line labels) for
  line charts with more than 2 series.
- Lines are straight segments, not smoothed; visible breaks for missing data.
  Bars are flat with ~2px radius, grouped (not stacked) by default; bar axes
  start at zero. Area fill ~12% opacity, single emphasized series or
  cumulative total only. Combo charts: max two types, labeled dual axes,
  used sparingly.
- Title is serif, in plain language. Axes thin, monospace tick labels.
  Horizontal hairline gridlines only, very low contrast. Legend above the
  chart, monospace, only when direct labeling isn't practical; clicking
  toggles a series with a smooth Rescale.
- Tooltip: L2 floating card, monospace numerals, color swatch per series, no
  layout shift. Data points keyboard-reachable (arrow keys), same tooltip on
  focus. Charts never animate on first render; only changes animate.
- Empty: axes and gridlines still render with a short sentence, no
  illustration. Loading: pulsing skeleton shape, not a spinner.
- Mobile: the chart scrolls horizontally within its own container; tooltip is
  tap-to-reveal; 44px targets.

## 12. Theming

- One fixed terracotta accent in every app; apps do not change it.
- Light and dark modes are the user's runtime choice; role-based tokens make
  both work everywhere. The printed/plain finish is build-time, not a runtime
  toggle.

## 13. Checklist for every new or modified component

- [ ] Uses existing design tokens only — no hard-coded colors, durations,
      shadows, z-index, or font stacks.
- [ ] Depth level chosen deliberately (L2/L1/L0/L−1) and unchanged by density
      mode; no arbitrary z-index.
- [ ] Status meaning follows the severity ladder and is never color alone.
- [ ] Both themes pass WCAG AA (check monospace metadata and on-accent text);
      visible focus ring; full keyboard parity.
- [ ] Motion uses a named verb, the shared durations/curve, respects
      reduced motion, and never animates the focus ring.
- [ ] Density-aware where relevant; 12px text floor and 44px touch targets
      hold in every mode.
- [ ] Works on phone: nothing wider than the viewport, no page-level
      horizontal scroll.
- [ ] No developer or build copy in the UI; empty, loading, and error states
      designed per the specs.
- [ ] Tests and Storybook stories cover interaction and a11y states.

## Sources

- [Colophon — Design System Spec](https://nickrobison.atlassian.net/wiki/spaces/ZK/pages/1837236225/Colophon+Design+System+Spec)
  (principles, tokens, theming, accessibility)
- [Colophon — Forms Spec](https://nickrobison.atlassian.net/wiki/spaces/ZK/pages/1838317570/Colophon+Forms+Spec)
- [Colophon — Data Tables Spec](https://nickrobison.atlassian.net/wiki/spaces/ZK/pages/1838415874/Colophon+Data+Tables+Spec)
- [Colophon — Charts Spec](https://nickrobison.atlassian.net/wiki/spaces/ZK/pages/1838940163/Colophon+Charts+Spec)
- [Colophon — Motion Spec](https://nickrobison.atlassian.net/wiki/spaces/ZK/pages/1860435969/Colophon+Motion+Spec)
  (tracks issue #255)
- [Colophon — Depth and Layering Spec](https://nickrobison.atlassian.net/wiki/spaces/ZK/pages/1860567045/Colophon+Depth+and+Layering+Spec)
