import type { CphDensity } from "@nickrobison/colophon";
import { defineConfigDomain, type CphConfigRegistry } from "@nickrobison/colophon-config";
import { z } from "zod";

import { DEFAULT_PAGE_SIZE, PAGE_SIZES } from "../table/pageSize";

// Derive the Zod enum literals from the shared union types so the schemas
// cannot drift from CphDensity.
const densityValues: readonly CphDensity[] = ["comfortable", "compact", "dense"];
const densitySchema = z.enum(densityValues);

// Derive the page size literals from PAGE_SIZES so the schema and the
// feature's page size list cannot drift apart.
const pageSizeSchema = z.union(PAGE_SIZES.map((size) => z.literal(size)));

export const tableDomain = defineConfigDomain({
  name: "table",
  schema: z.object({
    // Table density deliberately does NOT inherit core density: the
    // Confluence Tables Spec makes Compact the default for tables.
    density: densitySchema.default("compact"),
    pageSize: pageSizeSchema.default(DEFAULT_PAGE_SIZE),
    // Kept for the config surface per the issue; note the table's feature
    // registry does not currently include columnResizingFeature, so this
    // flag has no behavioral effect yet.
    enableColumnResizing: z.boolean().default(true),
  }),
  preferences: z.object({
    density: densitySchema.optional(),
  }),
});

declare module "@nickrobison/colophon-config" {
  interface CphConfigRegistry {
    table: typeof tableDomain;
  }
}

// Type-level regression: this package's augmentation registers `table`,
// and no sibling package's keys leak into this program.
type RegistryKeys = keyof CphConfigRegistry;
type HasTable = "table" extends RegistryKeys ? true : false;
type NoForms = "forms" extends RegistryKeys ? false : true;
const registryKeysAreRegistered: HasTable & NoForms = true;
void registryKeysAreRegistered;
