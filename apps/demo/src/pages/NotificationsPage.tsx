/** @packageDocumentation Demo notifications page. */

import { CphAppShell, CphButton } from "@nickrobison/colophon";
import { CphNotificationCenter, CphToaster, notify } from "@nickrobison/colophon-notifications";

export function NotificationsPage() {
  return (
    <CphAppShell>
      <h1>Notifications</h1>
      <p>Toast and ledger demo.</p>
      <CphButton variant="secondary" onPress={() => notify.success("Job submitted")}>
        Job submitted
      </CphButton>
      <CphButton variant="secondary" onPress={() => notify.error("Upload failed")}>
        Upload failed
      </CphButton>
      <CphButton variant="secondary" onPress={() => notify.info("Index update available")}>
        Index update available
      </CphButton>
      <CphButton variant="secondary" onPress={() => notify.warning("Review window closing")}>
        Review window closing
      </CphButton>
      <CphNotificationCenter />
      <CphToaster />
    </CphAppShell>
  );
}
