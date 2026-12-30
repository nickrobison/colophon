import { deepmerge } from "deepmerge-ts";
import { freeze } from "immer";
import type { z } from "zod";

import type { CphConfigDomain, CphDomainPreferenceOutput } from "./domain";
import { isRecord } from "./isRecord";
import type { CphConfigRegistry } from "./registry";
import type { CphConfigInput, CphResolvedConfig } from "./types";

export type CphDomainInput<K extends keyof CphConfigRegistry> = z.input<
  CphConfigRegistry[K]["schema"]
>;
export type CphDomainOutput<K extends keyof CphConfigRegistry> = z.output<
  CphConfigRegistry[K]["schema"]
>;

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
  // Stryker disable next-line ConditionalExpression
  const base = baseResult.success && isRecord(baseResult.data) ? baseResult.data : {};
  // Deep merge preserves sibling keys when a partial value overrides nested
  // objects; later inputs win for scalar leaves. deepmerge does not mutate
  // its inputs, so the schema defaults stay pristine.
  const inputs: Array<Record<string, unknown>> = [base];
  if (isRecord(appValue)) inputs.push(appValue);
  if (isRecord(preferenceValue)) inputs.push(preferenceValue);
  for (const override of overrides) {
    if (isRecord(override)) inputs.push(override);
  }
  const merged = deepmerge(...inputs) as Record<string, unknown>;
  const parsed = domainDef.schema.safeParse(merged);
  if (!parsed.success) {
    throw new Error(formatZodError(domain, parsed.error));
  }
  // Deep-freeze the resolved value so consumers cannot mutate the shared
  // config graph through context.
  return freeze(parsed.data as CphDomainOutput<K>, true) as CphDomainOutput<K>;
}

/**
 * Resolves the full config for all registered domains.
 */
export function resolveConfig(
  domains: Readonly<Record<keyof CphConfigRegistry, CphConfigDomain>>,
  config: Partial<CphConfigInput> | undefined,
  preferenceValues: CphPreferenceValues,
  overrides: readonly CphOverride[],
): CphResolvedConfig {
  // Collected as unknown per key: a union-indexed write into
  // CphResolvedConfig is not expressible; the result is cast once below.
  const resolved: Record<string, unknown> = {};
  for (const key of Object.keys(domains) as Array<keyof CphConfigRegistry>) {
    const appValue = config?.[key] as CphDomainInput<keyof CphConfigRegistry> | undefined;
    const preferenceValue = preferenceValues[key] as
      | CphDomainPreferenceOutput<keyof CphConfigRegistry>
      | undefined;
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
  // Domain values are already deep-frozen; freeze the top-level record so
  // the whole resolved graph is immutable.
  return freeze(resolved) as CphResolvedConfig;
}
