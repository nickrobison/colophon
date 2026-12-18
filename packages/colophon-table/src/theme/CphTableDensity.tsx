import type { CphDensity } from "@nickrobison/colophon";
import { useOptionalCphConfig } from "@nickrobison/colophon-config";
import { useContext, type ReactNode } from "react";

import { CphTableDensityContext, resolveCphTableDensity } from "./cphTableDensityContext";

/**
 * Table density provider. A provider without an explicit `density` resolves
 * to the resolved table config value when a config provider is present
 * (falling back to the compact spec default). Core provider density is
 * deliberately NOT inherited, so tables stay compact by default even
 * inside comfortable layouts. Nested table providers inherit from the
 * nearest table provider ancestor.
 */
export function CphTableDensityProvider({
  children,
  density,
}: Readonly<{
  children: ReactNode;
  density?: CphDensity;
}>) {
  const parent = useContext(CphTableDensityContext);
  const config = useOptionalCphConfig();
  // Explicit density prop wins; then the nearest table provider; then the
  // resolved table config value; then the spec default ("compact").
  const resolved = resolveCphTableDensity(density, parent ?? config?.table.density);
  return (
    <CphTableDensityContext.Provider value={resolved}>{children}</CphTableDensityContext.Provider>
  );
}
