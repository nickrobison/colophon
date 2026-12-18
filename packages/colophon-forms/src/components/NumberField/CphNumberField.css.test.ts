import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

// Native spin buttons are suppressed for `.cph-number-field` number inputs.
const here = import.meta.dirname;
const componentsCss = readFileSync(path.join(here, "../../components.css"), "utf8");

describe("CphNumberField spinner suppression", () => {
  it("hides WebKit spin buttons for number inputs under .cph-number-field", () => {
    expect(componentsCss).toMatch(
      /\.cph-number-field input\[type="number"\]::-webkit-outer-spin-button,\s*\.cph-number-field input\[type="number"\]::-webkit-inner-spin-button \{\s*-webkit-appearance: none;\s*margin: 0;\s*\}/,
    );
  });

  it("hides Firefox spin buttons via -moz-appearance", () => {
    expect(componentsCss).toMatch(
      /\.cph-number-field input\[type="number"\] \{\s*-moz-appearance: textfield;\s*\}/,
    );
  });
});
