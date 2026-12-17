export type { CphConfigRegistry } from "./registry";
export { defineConfigDomain, type CphConfigDomain } from "./domain";
export type { CphConfigInput, CphResolvedConfig } from "./types";
export {
  resolveConfig,
  resolveDomainValue,
  formatZodError,
  type CphOverride,
  type CphPreferenceValues,
} from "./resolve";
export { CphConfigProvider, CphConfigOverride } from "./provider";
export type { CphConfigProviderProps, CphConfigOverrideProps } from "./provider";
export { useCphConfig, useCphConfigDomain, useCphPreferences, useOptionalCphConfig } from "./hooks";
export type { CphPreferenceStorage } from "./preferences";
export { CphLocalStorageAdapter } from "./preferences";
