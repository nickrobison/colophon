import { defineConfigDomain, type CphConfigRegistry } from "@nickrobison/colophon-config";
import { z } from "zod";

const densitySchema = z.enum(["comfortable", "compact", "dense"] as const);
const themeSchema = z.enum(["light", "dark"] as const);

export const pdfDomain = defineConfigDomain({
  name: "pdf",
  schema: z
    .object({
      minZoom: z.number().default(0.75),
      maxZoom: z.number().default(1.5),
      defaultZoom: z.number().default(1),
      density: densitySchema.default("comfortable"),
      theme: themeSchema.default("light"),
    })
    .refine((value) => value.minZoom <= value.defaultZoom && value.defaultZoom <= value.maxZoom, {
      message: "defaultZoom must satisfy minZoom <= defaultZoom <= maxZoom",
      path: ["defaultZoom"],
    }),
});

declare module "@nickrobison/colophon-config" {
  interface CphConfigRegistry {
    pdf: typeof pdfDomain;
  }
}

// Type-level regression: this package's augmentation registers `pdf`,
// and no sibling package's keys leak into this program.
type RegistryKeys = keyof CphConfigRegistry;
type HasPdf = "pdf" extends RegistryKeys ? true : false;
type NoForms = "forms" extends RegistryKeys ? false : true;
const registryKeysAreRegistered: HasPdf & NoForms = true;
void registryKeysAreRegistered;
