/** @packageDocumentation Demo document studio page scaffold. */

import { CphAppShell, CphButton } from "@nickrobison/colophon";

export function DocumentPage() {
  return (
    <CphAppShell
      topBarLeading={
        <CphButton
          variant="text"
          onPress={() => {
            window.location.hash = "";
          }}
        >
          Back to dashboard
        </CphButton>
      }
    >
      <h1>Document studio</h1>
      <p>Document studio scaffold — parity content lands in a later stacked PR.</p>
    </CphAppShell>
  );
}
