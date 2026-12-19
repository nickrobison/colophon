import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const here = path.dirname(fileURLToPath(import.meta.url));
const css = readFileSync(path.join(here, "../../components.css"), "utf8");

describe("toast meta and timer styles", () => {
  it("scopes meta padding and timer selectors to opted-in toasts", () => {
    expect(css).toContain(".cph-toast--meta {");
    expect(css).not.toMatch(/\.cph-toast \{[^}]*padding-bottom/);
    expect(css).not.toMatch(/\.cph-toast \{[^}]*overflow: hidden/);
  });

  it("pauses the timer bar when sonner pauses or focuses the toast", () => {
    expect(css).toContain('.cph-toast--meta[data-paused="true"] .cph-toast__timer');
    expect(css).toContain('.cph-toast--meta[data-expanded="true"] .cph-toast__timer');
    expect(css).toContain('.cph-toast--meta[data-swiping="true"] .cph-toast__timer');
    expect(css).toContain("animation-play-state: paused;");
  });
});
