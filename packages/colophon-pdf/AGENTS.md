# AGENTS.md — @nickrobison/colophon-pdf

Before building or modifying anything here, read
[`../../docs/design-principles.md`](../../docs/design-principles.md), the
condensed design guidelines.

PDF is the printed-word extreme of the system, so the depth spec's print
rules apply directly:

- Material effects are **off** in print: no paper grain, no letterpress, no
  blind emboss, no etched rules — plain hairlines. Structure must read
  identically with every texture and type effect off.
- Depth collapses sensibly on paper: the well (L−1) reads as a tinted block
  with a hairline; forced-colors fallback is a solid top border.
- Contrast is measured on the plain surface token; effects never count toward
  it. WCAG AA still applies to every text and control.
- Typography and color roles follow the main sections: serif body, monospace
  metadata, 12px floor, severity-ladder status colors that are never
  color-alone.
