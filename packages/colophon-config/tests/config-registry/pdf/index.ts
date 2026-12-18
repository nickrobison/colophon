import type { Expect, HasKey, LacksKey } from "../assertions";

export { pdfDomain as registeredDomain } from "@nickrobison/colophon-pdf";

export type PdfIsolation = Expect<HasKey<"pdf"> & LacksKey<"forms"> & LacksKey<"table">>;
