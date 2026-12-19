import { z } from "zod";

import type { CphConfigDomain } from "./domain";
import { isRecord } from "./isRecord";
import { formatZodError } from "./resolve";

/**
 * Validated build config: domain name → locked field values.
 */
export type CphBuildConfig = Record<string, Record<string, unknown>>;

function hasKey(record: object, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(record, key);
}

/**
 * Validates a parsed build config against the domains' `build` schemas.
 * Unknown domains, unknown fields, missing build fields, and invalid
 * values throw. Diagnostics contain the domain and property path only.
 */
export function generateBuildConfig(
  input: unknown,
  domains: Readonly<Record<string, CphConfigDomain>>,
): CphBuildConfig {
  if (!isRecord(input)) {
    throw new Error("Build config must be a JSON object.");
  }
  const result: CphBuildConfig = {};
  for (const domainName of Object.keys(input)) {
    const domainDef = domains[domainName];
    if (domainDef === undefined) {
      throw new Error(`Unknown domain "${domainName}".`);
    }
    const build = domainDef.build;
    if (build === undefined) {
      throw new Error(`Domain "${domainName}" declares no build schema.`);
    }
    const domainInput = input[domainName];
    if (!isRecord(domainInput)) {
      throw new Error(`Domain "${domainName}" config must be a JSON object.`);
    }
    for (const field of Object.keys(domainInput)) {
      if (!hasKey(build, field)) {
        throw new Error(`Unknown field "${field}" for domain "${domainName}".`);
      }
    }
    for (const field of Object.keys(build)) {
      if (!hasKey(domainInput, field)) {
        throw new Error(`Missing field "${field}" for domain "${domainName}".`);
      }
    }
    // Validate the domain input as a whole so diagnostics carry the
    // property path (e.g. "pdf: minZoom").
    const buildSchema = z.object(Object.fromEntries(Object.entries(build)));
    const parsed = buildSchema.safeParse(domainInput);
    if (!parsed.success) {
      throw new Error(formatZodError(domainName, parsed.error));
    }
    // Re-validate the merged value (schema defaults + locked values) so
    // cross-field refinements on the domain schema (e.g. the pdf zoom
    // ordering constraints) also apply to build-locked values.
    const baseResult = domainDef.schema.safeParse({});
    if (!baseResult.success) {
      throw new Error(formatZodError(domainName, baseResult.error));
    }
    if (!isRecord(baseResult.data)) {
      throw new Error(`Domain "${domainName}" schema must produce a record.`);
    }
    const mergedInput: Record<string, unknown> = { ...baseResult.data, ...domainInput };
    const domainParsed = domainDef.schema.safeParse(mergedInput);
    if (!domainParsed.success) {
      throw new Error(formatZodError(domainName, domainParsed.error));
    }
    result[domainName] = parsed.data;
  }
  return result;
}

function formatValue(value: unknown): string {
  return JSON.stringify(value) ?? "null";
}

/**
 * Renders the deterministic TypeScript module for the validated build
 * config. One `export const <domain>Config` per locked domain.
 */
export function generateBuildConfigModuleText(
  input: unknown,
  domains: Readonly<Record<string, CphConfigDomain>>,
): string {
  const config = generateBuildConfig(input, domains);
  const lines: string[] = [
    'import type { CphResolvedConfig } from "@nickrobison/colophon-config";',
    "",
  ];
  const domainNames = Object.keys(config);
  // eslint-disable-next-line unicorn/no-array-sort -- target is ES2022, toSorted is ES2023
  domainNames.sort();
  for (const domainName of domainNames) {
    const domainDef = domains[domainName] as CphConfigDomain;
    const build = domainDef.build;
    if (build === undefined) continue;
    const fields = Object.keys(build);
    const satisfiesType = `Pick<CphResolvedConfig["${domainName}"], ${fields
      .map((field) => `"${field}"`)
      .join(" | ")}>`;
    const locked = config[domainName];
    if (locked === undefined) continue;
    lines.push(`export const ${domainName}Config = {`);
    for (const field of fields) {
      lines.push(`  ${field}: ${formatValue(locked[field])},`);
    }
    lines.push(`} as const satisfies ${satisfiesType};`);
  }
  return `${lines.join("\n")}\n`;
}
