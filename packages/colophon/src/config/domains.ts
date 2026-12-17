import { defineConfigDomain, type CphConfigRegistry } from "@nickrobison/colophon-config";
import { z } from "zod";

import type { CphDensity, CphTheme } from "../theme/cphContext";

// Derive the Zod enum literals from the shared union types so the schemas
// cannot drift from CphDensity / CphTheme.
const densityValues: readonly CphDensity[] = ["comfortable", "compact", "dense"];
const themeValues: readonly CphTheme[] = ["light", "dark"];
const densitySchema = z.enum(densityValues);
const themeSchema = z.enum(themeValues);

export const coreDomain = defineConfigDomain({
  name: "core",
  schema: z.object({
    density: densitySchema.default("comfortable"),
    theme: themeSchema.default("light"),
  }),
  preferences: z.object({
    density: densitySchema.optional(),
    theme: themeSchema.optional(),
  }),
});

// Skeleton domains: descriptor-only, no settings yet.
export const accessibilityDomain = defineConfigDomain({
  name: "accessibility",
  schema: z.object({}),
});

export const interactionDomain = defineConfigDomain({
  name: "interaction",
  schema: z.object({}),
});

declare module "@nickrobison/colophon-config" {
  interface CphConfigRegistry {
    core: typeof coreDomain;
    accessibility: typeof accessibilityDomain;
    interaction: typeof interactionDomain;
  }
}

// Type-level regression: the augmentation registers these keys in this
// program, and no other package's keys leak in (forms registers its own).
type RegistryKeys = keyof CphConfigRegistry;
type HasCore = "core" extends RegistryKeys ? true : false;
type NoForms = "forms" extends RegistryKeys ? false : true;
const registryKeysAreRegistered: HasCore & NoForms = true;
void registryKeysAreRegistered;
