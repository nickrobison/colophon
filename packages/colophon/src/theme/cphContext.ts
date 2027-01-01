import { createContext, useContext } from "react";

export type CphTheme = "light" | "dark";
export type CphDensity = "comfortable" | "compact" | "dense";

export const ThemeContext = createContext<{
  theme: CphTheme;
  setTheme: (theme: CphTheme) => void;
}>({
  theme: "light",
  setTheme: () => {},
});

export const DensityContext = createContext<{
  density: CphDensity;
  setDensity: (density: CphDensity) => void;
} | null>(null);

export function useCphTheme() {
  return useContext(ThemeContext);
}

/**
 * Reads the shared density state. Throws when called outside a
 * {@link CphProvider}.
 */
export function useCphDensity() {
  const value = useContext(DensityContext);
  if (value === null) {
    throw new Error("useCphDensity must be used inside <CphProvider>.");
  }
  return value;
}

/**
 * Reads the effective density for content decisions. Components rendered
 * outside a provider default to comfortable so isolated usage keeps detail.
 */
export function useCphDensityValue(): CphDensity {
  return useContext(DensityContext)?.density ?? "comfortable";
}
