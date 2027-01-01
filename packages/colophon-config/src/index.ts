export type { CphConfigRegistry } from "./registry";
export { defineConfigDomain, type CphConfigDomain, type CphConfigDomainBuild } from "./domain";
export type { CphConfigInput, CphResolvedConfig } from "./types";
export {
  resolveConfig,
  resolveDomainValue,
  formatZodError,
  type CphOverride,
  type CphPreferenceValues,
} from "./resolve";
export {
  generateBuildConfig,
  generateBuildConfigModuleText,
  type CphBuildConfig,
} from "./generate";
export { createConfiguredComponent } from "./factory";
export { CphConfigProvider, CphConfigOverride } from "./provider";
export type { CphConfigProviderProps, CphConfigOverrideProps } from "./provider";
export {
  useCphConfig,
  useCphConfigDomain,
  useCphPreferences,
  useOptionalCphConfig,
  useOptionalCphPreferences,
} from "./hooks";
export type { CphPreferenceStorage } from "./preferences";
export { CphLocalStorageAdapter } from "./preferences";
