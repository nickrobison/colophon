import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

// The default table min-width must fit the default shell content column:
// .cph-content is max-width: 64rem with 2rem side padding, so its inner
// width is 60rem. 64rem - 2 * 2rem === 60rem.
const here = import.meta.dirname;

const tableTokensCss = readFileSync(path.join(here, "table-tokens.css"), "utf8");
const tableComponentsCss = readFileSync(path.join(here, "components.css"), "utf8");
const colophonComponentsCss = readFileSync(
  path.join(here, "../../colophon/src/components.css"),
  "utf8",
);

describe("default table min-width", () => {
  it("defaults to the .cph-content inner width (60rem)", () => {
    expect(tableTokensCss).toMatch(/--cph-table-min-w:\s*60rem;/);
    expect(colophonComponentsCss).toContain("max-width: 64rem;");
    expect(colophonComponentsCss).toContain("padding: 2.5rem 2rem 4rem;");
  });

  it("keeps .cph-table min-width driven by the token", () => {
    expect(tableComponentsCss).toMatch(
      /\.cph-table\s*\{[^}]*min-width:\s*var\(--cph-table-min-w\);/,
    );
  });
});
