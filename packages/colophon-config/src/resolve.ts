import type { z } from "zod";

import type { CphConfigDomain, CphDomainPreferenceOutput } from "./domain";
import type { CphConfigRegistry } from "./registry";
import type { CphConfigInput, CphResolvedConfig } from "./types";

export type CphDomainInput<K extends keyof CphConfigRegistry> = z.input<
  CphConfigRegistry[K]["schema"]
>;
export type CphDomainOutput<K extends keyof CphConfigRegistry> = z.output<
  CphConfigRegistry[K]["schema"]
>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * A scoped override (from `CphConfigOverride`).
 */
export interface CphOverride {
  readonly domain: keyof CphConfigRegistry;
  readonly value: CphDomainInput<keyof CphConfigRegistry>;
}

export type CphPreferenceValues = {
  [K in keyof CphConfigRegistry]?: CphDomainPreferenceOutput<K>;
};

/**
 * Formats a Zod error as `domain: property.path: message`, joined by "; ".
 * Never includes the offending value.
 */
export function formatZodError(domainName: string, error: z.ZodError): string {
  return error.issues
    .map(
      (issue) =>
        `${domainName}: ${issue.path.length > 0 ? issue.path.join(".") : "(root)"}: ${issue.message}`,
    )
    .join("; ");
}

/**
 * Resolves one domain value. Precedence, highest first:
 * scoped overrides > user preference > app config > schema defaults.
 * Overrides are applied in nesting order, so the innermost (last) wins.
 * The merged value is validated against the domain schema.
 */
export function resolveDomainValue<K extends keyof CphConfigRegistry>(
  domain: K,
  domainDef: CphConfigDomain,
  appValue: CphDomainInput<K> | undefined,
  preferenceValue: CphDomainPreferenceOutput<K> | undefined,
  overrides: readonly CphDomainInput<K>[],
): CphDomainOutput<K> {
  const baseResult = domainDef.schema.safeParse({});
  const base = baseResult.success && isRecord(baseResult.data) ? baseResult.data : {};
  let value = { ...(base as Record<string, unknown>) };
  if (appValue !== undefined) Object.assign(value, appValue);
  if (preferenceValue !== undefined) Object.assign(value, preferenceValue);
  for (const override of overrides) Object.assign(value, override);
  const parsed = domainDef.schema.safeParse(value);
  if (!parsed.success) {
    throw new Error(formatZodError(domain, parsed.error));
  }
  return parsed.data as CphDomainOutput<K>;
}

/**
 * Resolves the full config for all registered domains.
 */
export function resolveConfig(
  domains: Readonly<Record<keyof CphConfigRegistry, CphConfigDomain>>,
  config: CphConfigInput | undefined,
  preferenceValues: CphPreferenceValues,
  overrides: readonly CphOverride[],
): CphResolvedConfig {
  const resolved = {} as CphResolvedConfig;
  for (const key of Object.keys(domains) as Array<keyof CphConfigRegistry>) {
    const appValue = config?.[key];
    const preferenceValue = preferenceValues[key];
    const domainOverrides = overrides
      .filter((override) => override.domain === key)
      .map((override) => override.value);
    resolved[key] = resolveDomainValue(
      key,
      domains[key],
      appValue,
      preferenceValue,
      domainOverrides,
    );
  }
  return resolved;
}
