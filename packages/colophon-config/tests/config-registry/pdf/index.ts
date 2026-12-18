import { pdfDomain } from "@nickrobison/colophon-pdf";

import type { Expect, HasKey, LacksKey } from "../assertions";

export type PdfIsolation = Expect<HasKey<"pdf"> & LacksKey<"forms"> & LacksKey<"table">>;

export const registeredDomain = pdfDomain;
