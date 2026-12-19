import type { z } from "zod";

import type { CphConfigRegistry } from "./registry";

/**
 * Whitelist of build-lockable fields for a domain: a subset of the schema's
 * output fields, each mapped to its Zod schema. The build-time generator
 * validates configuration against these schemas only; any other field is
 * a hard error.
 */
export type CphConfigDomainBuild<TSchema extends z.ZodType = z.ZodType> = {
  readonly [K in keyof z.output<TSchema>]?: z.ZodType;
};

/**
 * Structural shape of a domain descriptor. `schema` is generic so the
 * concrete Zod schema type flows into registry-derived types.
 * `preferences` is generic so domains without preferences can be
 * distinguished from domains with a preferences schema.
 */
export interface CphConfigDomain<
  TSchema extends z.ZodType = z.ZodType,
  TPrefs extends z.ZodType | undefined = z.ZodType | undefined,
> {
  readonly name: string;
  readonly schema: TSchema;
  readonly preferences?: TPrefs;
  readonly build?: CphConfigDomainBuild<TSchema>;
}

/**
 * Creates a domain descriptor. `name` is constrained to registered keys,
 * so a typo or unregistered domain fails at compile time.
 */
export function defineConfigDomain<
  TName extends keyof CphConfigRegistry,
  TSchema extends z.ZodType,
  TPrefs extends z.ZodType | undefined,
>(desc: Omit<CphConfigDomain<TSchema, TPrefs>, "name"> & { readonly name: TName }) {
  return desc;
}

/**
 * The concrete preferences schema for a domain, if the domain declares one.
 */
type DomainPreferenceSchema<K extends keyof CphConfigRegistry> = NonNullable<
  CphConfigRegistry[K]["preferences"]
>;

/**
 * App input type for a domain's preference fields (undefined when the
 * domain declares no preferences schema).
 */
export type CphDomainPreferenceInput<K extends keyof CphConfigRegistry> =
  K extends keyof CphConfigRegistry
    ? DomainPreferenceSchema<K> extends undefined
      ? undefined
      : z.input<DomainPreferenceSchema<K>>
    : never;

/**
 * Resolved output type for a domain's preference fields.
 */
export type CphDomainPreferenceOutput<K extends keyof CphConfigRegistry> =
  K extends keyof CphConfigRegistry
    ? DomainPreferenceSchema<K> extends undefined
      ? undefined
      : z.output<DomainPreferenceSchema<K>>
    : never;
