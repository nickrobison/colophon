import { formsDomain } from "@nickrobison/colophon-forms";

import type { Expect, HasKey, LacksKey } from "../assertions";

export type FormsIsolation = Expect<
  HasKey<"forms"> & LacksKey<"core"> & LacksKey<"table"> & LacksKey<"pdf">
>;

export const registeredDomain = formsDomain;
