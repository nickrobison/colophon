import { useContext } from "react";

import { CphConfigContext } from "./context";
import type { CphConfigRegistry } from "./registry";
import type { CphResolvedConfig } from "./types";

/**
 * Reads the shared config. Throws when used outside a `CphConfigProvider`.
 */
export function useCphConfig(): CphResolvedConfig {
  const context = useContext(CphConfigContext);
  if (context === null) {
    throw new Error("useCphConfig must be used within a CphConfigProvider.");
  }
  return context.resolved;
}

/**
 * Reads one registered domain's resolved config. Throws outside a provider.
 */
export function useCphConfigDomain<K extends keyof CphConfigRegistry>(
  domain: K,
): CphResolvedConfig[K] {
  const context = useContext(CphConfigContext);
  if (context === null) {
    throw new Error("useCphConfigDomain must be used within a CphConfigProvider.");
  }
  return context.resolved[domain];
}

/**
 * Optional variant for packages that degrade gracefully without a provider.
 */
export function useOptionalCphConfig(): CphResolvedConfig | null {
  return useContext(CphConfigContext)?.resolved ?? null;
}

/**
 * Reads preference values and provides a setter. Preferences are validated
 * against the domain's preferences schema before being stored.
 */
export function useCphPreferences() {
  const context = useContext(CphConfigContext);
  if (context === null) {
    throw new Error("useCphPreferences must be used within a CphConfigProvider.");
  }
  return {
    current: context.preferences,
    setPreference: context.setPreference,
  };
}

/**
 * Optional variant for packages that integrate with preferences when a
 * `CphConfigProvider` is present and keep a local fallback otherwise.
 */
export function useOptionalCphPreferences() {
  const context = useContext(CphConfigContext);
  if (context === null) return null;
  return {
    current: context.preferences,
    setPreference: context.setPreference,
  };
}
