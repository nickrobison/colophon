import type { Expect, HasKey, LacksKey } from "../assertions";

export { formsDomain as registeredDomain } from "@nickrobison/colophon-forms";

export type FormsIsolation = Expect<
  HasKey<"forms"> & LacksKey<"core"> & LacksKey<"table"> & LacksKey<"pdf">
>;
