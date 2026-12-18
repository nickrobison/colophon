import { tableDomain } from "@nickrobison/colophon-table";

import type { Expect, HasKey, LacksKey } from "../assertions";

export type TableIsolation = Expect<HasKey<"table"> & LacksKey<"forms"> & LacksKey<"pdf">>;

export const registeredDomain = tableDomain;
