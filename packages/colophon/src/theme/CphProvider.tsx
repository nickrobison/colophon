import { useOptionalCphConfig, useOptionalCphPreferences } from "@nickrobison/colophon-config";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";

import { DensityContext, ThemeContext, type CphDensity, type CphTheme } from "./cphContext";

export interface CphProviderProps {
  children: ReactNode;
  defaultTheme?: CphTheme;
  defaultDensity?: CphDensity;
}

/**
 * Colophon root provider — applies data-theme / data-density to a wrapper div.
 * Pure react-aria compatible, no Radix dependency.
 *
 * Precedence for the effective theme/density: an in-app `setTheme` /
 * `setDensity` call, then the explicit `defaultTheme` / `defaultDensity`
 * prop, then the `core` domain of the config system (when a config
 * provider is present), then the builtin defaults. Under a config
 * provider, `setDensity` writes the `core` preference so storage and
 * cross-provider changes live-sync; without one it stays provider-local.
 * The provider never duplicates config state.
 */
export function CphProvider({
  children,
  defaultTheme,
  defaultDensity,
}: Readonly<CphProviderProps>) {
  const config = useOptionalCphConfig();
  const setPreference = useOptionalCphPreferences()?.setPreference;

  // In-app overrides start unset; props, config, and the builtin defaults
  // remain the ambient fallbacks.
  const [localTheme, setLocalTheme] = useState<CphTheme | null>(null);
  const [localDensity, setLocalDensity] = useState<CphDensity | null>(null);

  const theme = localTheme ?? defaultTheme ?? config?.core.theme ?? "light";
  const density = localDensity ?? defaultDensity ?? config?.core.density ?? "comfortable";

  const setTheme = useCallback((next: CphTheme) => setLocalTheme(next), []);
  const setDensity = useCallback(
    (next: CphDensity) => {
      setLocalDensity(next);
      if (setPreference !== undefined) {
        setPreference("core", { density: next });
      }
    },
    [setPreference],
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const themeValue = useMemo(() => ({ theme, setTheme }), [theme, setTheme]);
  const densityValue = useMemo(() => ({ density, setDensity }), [density, setDensity]);

  return (
    <ThemeContext.Provider value={themeValue}>
      <DensityContext.Provider value={densityValue}>
        <div className="cph-root" data-density={density} data-theme={theme}>
          {children}
        </div>
      </DensityContext.Provider>
    </ThemeContext.Provider>
  );
}
