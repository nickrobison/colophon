import { CphProvider } from "@nickrobison/colophon";
import { CphConfigProvider } from "@nickrobison/colophon-config";
import type { ReactNode } from "react";

import { domains } from "./domains";

export interface ConfigTestProvidersProps {
  readonly children: ReactNode;
}

// Shared wrapper for rendering demo pages in tests. The pages read
// density/theme (and the table row density) from the config domains, so
// they must render inside CphConfigProvider with the registered domains;
// the inner CphProvider supplies the shell root element.
export function ConfigTestProviders({ children }: ConfigTestProvidersProps) {
  return (
    <CphConfigProvider domains={domains}>
      <CphProvider>{children}</CphProvider>
    </CphConfigProvider>
  );
}
