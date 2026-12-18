import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

// The sidebar chevron must rotate via the trigger's actual state
// attribute: React Aria puts aria-expanded on the trigger Button, not
// data-expanded (which only lands on the Disclosure root). Mirrors the
// .cph-nav-section__trigger[aria-expanded="true"] pattern.
const here = import.meta.dirname;
const componentsCss = readFileSync(path.join(here, "../../components.css"), "utf8");

describe("collapsible sidebar chevron rotation selectors", () => {
  it("targets the trigger aria-expanded state", () => {
    expect(componentsCss).toMatch(
      /\.cph-collapsible-sidebar__trigger\[aria-expanded="true"\] svg \{\s*transform: rotate\(0deg\);\s*\}/,
    );
  });

  it("keeps the collapsed default rotation and transition", () => {
    expect(componentsCss).toMatch(
      /\.cph-collapsible-sidebar__trigger svg \{\s*transform: rotate\(-90deg\);\s*transition: transform var\(--cph-motion-sm\) var\(--cph-ease-out\);\s*\}/,
    );
  });

  it("collapses the root to a rail via the collapsed modifier", () => {
    expect(componentsCss).toMatch(/\.cph-collapsible-sidebar--collapsed \{\s*width: 3rem;/);
  });

  it("hides the panel content while the sidebar is collapsed", () => {
    expect(componentsCss).toMatch(
      /\.cph-collapsible-sidebar__panel\[aria-hidden="true"\] \{\s*display: none;\s*\}/,
    );
  });
});
