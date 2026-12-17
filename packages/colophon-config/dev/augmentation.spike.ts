import { z } from "zod";

import { defineConfigDomain } from "../src/domain";
import type { CphResolvedConfig } from "../src/types";

const tableDomain = defineConfigDomain({
  name: "table",
  schema: z.object({ density: z.enum(["compact", "comfortable"]) }),
  preferences: z.object({ density: z.enum(["compact", "comfortable"]).optional() }),
});

declare module "@nickrobison/colophon-config" {
  interface CphConfigRegistry {
    table: typeof tableDomain;
  }
}

// Type-level proof: the augmented registry key flows into CphResolvedConfig.
type Resolved = CphResolvedConfig;
type TableResolved = Resolved["table"];
const tableResolved: TableResolved = {} as TableResolved;
void tableResolved;
