import { defineConfigDomain } from "@nickrobison/colophon-config";
import { z } from "zod";

// Skeleton domain: descriptor-only, no settings yet.
export const formsDomain = defineConfigDomain({
  name: "forms",
  schema: z.object({}),
});

declare module "@nickrobison/colophon-config" {
  interface CphConfigRegistry {
    forms: typeof formsDomain;
  }
}
