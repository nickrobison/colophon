import { CphButton, composeClassName } from "@nickrobison/colophon";
import { Maximize, Minimize } from "lucide-react";
import { type RefObject, useEffect, useState } from "react";

import { usePdfViewer } from "../../pdf/context";

export interface CphPdfFullscreenProps {
  className?: string;
}

function isFullscreenSupported(): boolean {
  return typeof document !== "undefined" && document.fullscreenEnabled;
}

/** True only when the viewer host itself is the fullscreen element. */
function isHostFullscreen(viewerHostRef: RefObject<HTMLDivElement | null>): boolean {
  if (typeof document === "undefined") return false;
  const host = viewerHostRef.current;
  return Boolean(host && document.fullscreenElement && document.fullscreenElement === host);
}

/**
 * Fullscreen toggle for the viewer host (the `.cph-pdf-viewer` root, via the
 * viewer context). Enter requests fullscreen on that host; Exit calls
 * `document.exitFullscreen()`. Escape exits via the browser default.
 */
export function CphPdfFullscreen({ className }: Readonly<CphPdfFullscreenProps>) {
  const { viewerHostRef } = usePdfViewer();
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    // Sync on mount too: the host may already be fullscreen (e.g. after a
    // remount while the viewer is fullscreen).
    setIsFullscreen(isHostFullscreen(viewerHostRef));
    const onChange = () => setIsFullscreen(isHostFullscreen(viewerHostRef));
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, [viewerHostRef]);

  const toggle = () => {
    const host = viewerHostRef.current;
    // Only the viewer's own host counts as fullscreen, so exiting never
    // targets a fullscreen element owned by something else on the page.
    if (host && document.fullscreenElement === host) {
      document.exitFullscreen().catch(() => {});
      return;
    }
    if (!host || !isFullscreenSupported()) return;
    host.requestFullscreen().catch(() => {});
  };

  const supported = isFullscreenSupported();

  return (
    <CphButton
      variant="nav"
      className={composeClassName("cph-pdf-fullscreen", className)}
      aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
      aria-pressed={isFullscreen}
      isDisabled={!supported}
      onPress={toggle}
    >
      {isFullscreen ? (
        <Minimize size={16} aria-hidden={true} />
      ) : (
        <Maximize size={16} aria-hidden={true} />
      )}
    </CphButton>
  );
}
