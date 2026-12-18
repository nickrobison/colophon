import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

// .cph-main is a flex child of .cph-app-shell; without min-width: 0 its
// intrinsic content min width can push it past the flex line, causing
// horizontal overflow and layout shift when sidebar/children toggle.
const here = import.meta.dirname;
const componentsCss = readFileSync(path.join(here, "components.css"), "utf8");

describe(".cph-main min-width", () => {
  it("sets min-width: 0 on the main flex child", () => {
    expect(componentsCss).toMatch(
      /\.cph-main \{\s*min-height: 100vh;\s*flex: 1;\s*min-width: 0;\s*margin-left: var\(--cph-sidebar-width\);\s*\}/,
    );
  });
});
