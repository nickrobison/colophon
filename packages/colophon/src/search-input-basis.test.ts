import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

// Icon + input + clear must stay on one row in narrow containers: the input
// needs flex-basis 0 (% of the container) instead of auto (intrinsic
// ~170px), so it shrinks with the available width. The wrapper keeps
// flex-wrap so attached results still wrap below the field.
const here = import.meta.dirname;
const componentsCss = readFileSync(path.join(here, "components.css"), "utf8");

describe("search input basis", () => {
  it("gives the input a zero flex basis", () => {
    expect(componentsCss).toMatch(/\.cph-search__input \{\s*flex: 1 1 0%;\s*min-width: 0;/);
  });
});
