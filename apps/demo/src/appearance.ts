import type { CphDensity, CphTheme } from "@nickrobison/colophon";

export interface DemoAppearance {
  readonly theme: CphTheme;
  readonly density: CphDensity;
}

/** Reads the theme and density query overrides shared by all demo pages. */
export function readAppearance(): DemoAppearance {
  const params = new URLSearchParams(window.location.search);
  const theme = params.get("theme");
  const density = params.get("density");
  return {
    theme: theme === "dark" ? "dark" : "light",
    density: density === "compact" || density === "dense" ? density : "comfortable",
  };
}
