import { createContext } from "react";

import type { CphConfigDomain, CphDomainPreferenceInput } from "./domain";
import type { CphConfigRegistry } from "./registry";
import type { CphPreferenceValues } from "./resolve";
import type { CphResolvedConfig } from "./types";

export interface CphConfigContextValue {
  readonly domains: Readonly<Record<keyof CphConfigRegistry, CphConfigDomain>>;
  readonly resolved: CphResolvedConfig;
  readonly preferences: CphPreferenceValues;
  readonly setPreference: <K extends keyof CphConfigRegistry>(
    domain: K,
    value: CphDomainPreferenceInput<K>,
  ) => void;
}

export const CphConfigContext = createContext<CphConfigContextValue | null>(null);
