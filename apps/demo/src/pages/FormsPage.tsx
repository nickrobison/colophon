/** @packageDocumentation Demo forms page scaffold. */

import { CphAppShell, CphButton } from "@nickrobison/colophon";

export function FormsPage() {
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
      <h1>Forms</h1>
      <p>Forms page scaffold — parity content lands in a later stacked PR.</p>
    </CphAppShell>
  );
}
