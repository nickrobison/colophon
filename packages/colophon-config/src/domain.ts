import type { z } from "zod";

import type { CphConfigRegistry } from "./registry";

/**
 * Structural shape of a domain descriptor. The schema is generic so the
 * concrete Zod schema type flows into registry-derived types.
 */
export interface CphConfigDomain<TSchema extends z.ZodType = z.ZodType> {
  readonly name: string;
  readonly schema: TSchema;
  readonly preferences?: z.ZodType;
}

/**
 * Creates a domain descriptor. `name` is constrained to registered keys,
 * so a typo or unregistered domain fails at compile time.
 */
export function defineConfigDomain<
  TName extends keyof CphConfigRegistry & string,
  TSchema extends z.ZodType,
>(
  desc: Omit<CphConfigDomain<TSchema>, "name"> & { readonly name: TName },
): CphConfigDomain<TSchema> & { readonly name: TName } {
  return desc;
}

/**
 * App input type for a domain's preference fields (undefined when the
 * domain declares no preferences schema).
 */
export type CphDomainPreferenceInput<K extends keyof CphConfigRegistry> =
  CphConfigRegistry[K]["preferences"] extends undefined
    ? undefined
    : z.input<CphConfigRegistry[K]["preferences"]>;

/**
 * Resolved output type for a domain's preference fields.
 */
export type CphDomainPreferenceOutput<K extends keyof CphConfigRegistry> =
  CphConfigRegistry[K]["preferences"] extends undefined
    ? undefined
    : z.output<CphConfigRegistry[K]["preferences"]>;
