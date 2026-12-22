import { accessibilityDomain, coreDomain, interactionDomain } from "@nickrobison/colophon";
import type { CphConfigDomain, CphConfigRegistry } from "@nickrobison/colophon-config";
import { formsDomain } from "@nickrobison/colophon-forms";
import { pdfDomain } from "@nickrobison/colophon-pdf";
import { tableDomain } from "@nickrobison/colophon-table";

// Every registered domain key must be present; explicit registration.
export const domains: Record<keyof CphConfigRegistry, CphConfigDomain> = {
  core: coreDomain,
  accessibility: accessibilityDomain,
  interaction: interactionDomain,
  forms: formsDomain,
  table: tableDomain,
  pdf: pdfDomain,
};
