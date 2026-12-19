import { coreDomain } from "@nickrobison/colophon";
import { CphConfigProvider, useCphConfig } from "@nickrobison/colophon-config";
import { CphForm, formsDomain } from "@nickrobison/colophon-forms";
import { CphToaster } from "@nickrobison/colophon-notifications";
import { CphPdfViewer, pdfDomain } from "@nickrobison/colophon-pdf";
import { tableDomain } from "@nickrobison/colophon-table";

// Importing every public package in one program exercises cross-package
// registry augmentation merging, like the intended consumer usage.
export const registeredDomains = { coreDomain, formsDomain, pdfDomain, tableDomain };

export const publicApi = {
  CphConfigProvider,
  CphForm,
  CphPdfViewer,
  CphToaster,
  useCphConfig,
};
