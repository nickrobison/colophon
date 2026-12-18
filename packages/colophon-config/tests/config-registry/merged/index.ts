import { coreDomain } from "@nickrobison/colophon";
import type { CphResolvedConfig } from "@nickrobison/colophon-config";
import { formsDomain } from "@nickrobison/colophon-forms";
import { pdfDomain } from "@nickrobison/colophon-pdf";
import { tableDomain } from "@nickrobison/colophon-table";

import type { Expect, HasKey } from "../assertions";

type ResolvedHasKey<K extends PropertyKey> = K extends keyof CphResolvedConfig ? true : false;

export type MergedRegistryKeysAreRegistered = Expect<
  HasKey<"core"> &
    HasKey<"accessibility"> &
    HasKey<"interaction"> &
    HasKey<"forms"> &
    HasKey<"table"> &
    HasKey<"pdf">
>;

export type MergedResolvedKeysArePresent = Expect<
  ResolvedHasKey<"core"> & ResolvedHasKey<"forms"> & ResolvedHasKey<"table"> & ResolvedHasKey<"pdf">
>;

export const domains = { coreDomain, formsDomain, pdfDomain, tableDomain };
