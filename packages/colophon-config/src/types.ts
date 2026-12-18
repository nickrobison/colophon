import type { z } from "zod";

import type { CphConfigRegistry } from "./registry";

/**
 * Root resolved config type, derived from the registry. Each domain maps to
 * its Zod output type (defaults applied).
 */
export type CphResolvedConfig = {
  [K in keyof CphConfigRegistry]: z.output<CphConfigRegistry[K]["schema"]>;
};

/**
 * Root app config input type, derived from the registry. Each domain maps to
 * its Zod input type (partial where schemas declare defaults).
 */
export type CphConfigInput = {
  [K in keyof CphConfigRegistry]: z.input<CphConfigRegistry[K]["schema"]>;
};
