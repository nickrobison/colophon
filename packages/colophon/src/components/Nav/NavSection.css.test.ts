import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

// The nav section chevron must rotate via the trigger's actual state
// attribute: React Aria puts aria-expanded on the trigger Button, not
// data-expanded (which only lands on the Disclosure root). Mirrors the
// .cph-disclosure__trigger[aria-expanded="true"] pattern.
const here = import.meta.dirname;
const componentsCss = readFileSync(path.join(here, "../../components.css"), "utf8");

describe("nav section chevron rotation selectors", () => {
  it("targets the trigger aria-expanded state", () => {
    expect(componentsCss).toMatch(
      /\.cph-nav-section__trigger\[aria-expanded="true"\] svg \{\s*transform: rotate\(0deg\);\s*\}/,
    );
  });

  it("keeps the collapsed default rotation and transition", () => {
    expect(componentsCss).toMatch(
      /\.cph-nav-section__trigger svg \{\s*transform: rotate\(-90deg\);/,
    );
    expect(componentsCss).toMatch(
      /\.cph-nav-section__trigger svg \{\s*transform: rotate\(-90deg\);\s*transition: transform var\(--cph-motion-sm\) var\(--cph-ease-out\);/,
    );
  });

  it("keeps nav item color contextual for graphite and paper surfaces", () => {
    // Nav items default to ink-soft (readable on paper); inside the graphite
    // sidebar they switch to the fixed light sidebar text token.
    expect(componentsCss).toMatch(/\.cph-nav__item \{[^}]*color: var\(--cph-ink-soft\);/);
    expect(componentsCss).toMatch(
      /\.cph-sidebar \.cph-nav__item \{\s*color: var\(--cph-sidebar-text\);\s*\}/,
    );
  });
});
