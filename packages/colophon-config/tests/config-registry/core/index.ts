import { coreDomain } from "@nickrobison/colophon";

import type { Expect, HasKey, LacksKey } from "../assertions";

export type CoreIsolation = Expect<
  HasKey<"core"> &
    HasKey<"accessibility"> &
    HasKey<"interaction"> &
    LacksKey<"forms"> &
    LacksKey<"table"> &
    LacksKey<"pdf">
>;

export const registeredDomain = coreDomain;
