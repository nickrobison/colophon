import { defineConfigDomain, type CphConfigRegistry } from "@nickrobison/colophon-config";
import { z } from "zod";

import {
  DEFAULT_MAX_ZOOM,
  DEFAULT_MIN_ZOOM,
  MAX_SUPPORTED_ZOOM,
  MIN_SUPPORTED_ZOOM,
} from "../pdf/zoom";

const densitySchema = z.enum(["comfortable", "compact", "dense"] as const);
const themeSchema = z.enum(["light", "dark"] as const);
const zoomSchema = z.number().min(MIN_SUPPORTED_ZOOM).max(MAX_SUPPORTED_ZOOM);

export const pdfDomain = defineConfigDomain({
  name: "pdf",
  schema: z
    .object({
      minZoom: zoomSchema.default(DEFAULT_MIN_ZOOM),
      maxZoom: zoomSchema.default(DEFAULT_MAX_ZOOM),
      defaultZoom: zoomSchema.default(1),
      density: densitySchema.default("comfortable"),
      theme: themeSchema.default("light"),
    })
    .refine((value) => value.minZoom <= value.maxZoom, {
      message: "minZoom must be less than or equal to maxZoom",
      path: ["minZoom"],
    })
    .refine((value) => value.minZoom <= value.defaultZoom && value.defaultZoom <= value.maxZoom, {
      message: "defaultZoom must satisfy minZoom <= defaultZoom <= maxZoom",
      path: ["defaultZoom"],
    }),
  build: {
    minZoom: zoomSchema,
    maxZoom: zoomSchema,
    defaultZoom: zoomSchema,
  },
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
