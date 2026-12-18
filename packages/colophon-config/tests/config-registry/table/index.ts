import type { Expect, HasKey, LacksKey } from "../assertions";

export { tableDomain as registeredDomain } from "@nickrobison/colophon-table";

export type TableIsolation = Expect<HasKey<"table"> & LacksKey<"forms"> & LacksKey<"pdf">>;
