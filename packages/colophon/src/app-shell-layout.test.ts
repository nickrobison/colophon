import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const here = import.meta.dirname;
const tokensCss = readFileSync(path.join(here, "foundation/tokens.css"), "utf8");
const componentsCss = readFileSync(path.join(here, "components.css"), "utf8");

describe("app shell layout", () => {
  it("defines the topbar height token", () => {
    expect(tokensCss).toContain("--cph-topbar-h: 5.25rem;");
  });

  it("uses the topbar height token", () => {
    expect(componentsCss).toMatch(/\.cph-topbar \{[^}]*height: var\(--cph-topbar-h\);/);
  });

  it("supports full-bleed content", () => {
    expect(componentsCss).toMatch(/\.cph-content--full \{[^}]*max-width: none;[^}]*padding: 0;/);
  });
});
