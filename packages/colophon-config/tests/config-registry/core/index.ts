import type { Expect, HasKey, LacksKey } from "../assertions";

export { coreDomain as registeredDomain } from "@nickrobison/colophon";

export type CoreIsolation = Expect<
  HasKey<"core"> &
    HasKey<"accessibility"> &
    HasKey<"interaction"> &
    LacksKey<"forms"> &
    LacksKey<"table"> &
    LacksKey<"pdf">
>;
