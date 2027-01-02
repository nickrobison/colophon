import assert from "node:assert/strict";
import test from "node:test";

import {
  findCascadeOrderErrors,
  findPackedFeatureErrors,
  findUncompiledTailwindDirectiveErrors,
} from "./css.mjs";

test("findCascadeOrderErrors accepts explicit canonical declarations and canonical blocks", () => {
  assert.deepEqual(
    findCascadeOrderErrors(
      "/* generated */\n@layer properties, theme, base, components, utilities;\n@layer components { }",
    ),
    [],
  );
  assert.deepEqual(
    findCascadeOrderErrors(
      "@layer properties { }\n@layer theme { }\n@layer base { }\n@layer components { }\n@layer utilities { }",
    ),
    [],
  );
});

test("findCascadeOrderErrors rejects missing or import-order-dependent layer declarations", () => {
  assert.deepEqual(findCascadeOrderErrors("@layer components { }\n@layer properties { }"), [
    "expected layer order properties, theme, base, components, utilities, found components, properties",
  ]);
  assert.deepEqual(findCascadeOrderErrors(".cph-badge { }"), [
    "expected layer order properties, theme, base, components, utilities, found none",
  ]);
});

test("findPackedFeatureErrors reports missing component, utility, and token output", () => {
  const complete = [
    ".cph-badge",
    ".cph-calendar",
    ".cph-date-picker",
    ".cph-date-range-picker",
    ".cph-datetime-section",
    ".cph-field",
    ".cph-table-root",
    ".cph-time-field",
    ".cph-toast",
    ".cph-pdf-viewer",
    ".gap-cph-3",
    ".border-l-\\[3px\\]",
    ".duration-cph-sm",
    "--cph-paper:",
  ].join(" ");
  assert.deepEqual(findPackedFeatureErrors(complete), []);
  assert.deepEqual(findPackedFeatureErrors(".cph-badge"), [
    "missing packed CSS feature .cph-calendar",
    "missing packed CSS feature .cph-date-picker",
    "missing packed CSS feature .cph-date-range-picker",
    "missing packed CSS feature .cph-datetime-section",
    "missing packed CSS feature .cph-field",
    "missing packed CSS feature .cph-table-root",
    "missing packed CSS feature .cph-time-field",
    "missing packed CSS feature .cph-toast",
    "missing packed CSS feature .cph-pdf-viewer",
    "missing packed CSS feature .gap-cph-3",
    "missing packed CSS feature .border-l-\\[3px\\]",
    "missing packed CSS feature .duration-cph-sm",
    "missing packed CSS feature --cph-paper:",
  ]);
});

test("findUncompiledTailwindDirectiveErrors rejects raw source/reference/import at-rules", () => {
  assert.deepEqual(findUncompiledTailwindDirectiveErrors(".cph-badge { color: red; }"), []);
  assert.deepEqual(
    findUncompiledTailwindDirectiveErrors(
      '@source "./**/*.{ts,tsx}";\n@reference "theme.css";\n@import "tailwindcss/utilities.css";',
    ),
    [
      "uncompiled Tailwind directive @source",
      "uncompiled Tailwind directive @reference",
      "uncompiled Tailwind directive @import",
    ],
  );
});
