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

// Type-level regression: this package's augmentation registers `pdf` in
// every program that imports the package. Cross-package isolation is covered
// by dedicated type-test programs rather than shipped source.
type HasPdf = "pdf" extends keyof CphConfigRegistry ? true : false;
export const registryKeysAreRegistered: HasPdf = true;
