import { CphDensitySelection } from "@nickrobison/colophon";

import { useCphPdfViewerPrefs } from "../../pdf/viewerPrefsContext";

export interface CphPdfDensityProps {
  /** Extra class names for the density group. */
  className?: string;
}

/**
 * Comfortable/compact/dense selector. Delegates to the shared core
 * {@link CphDensitySelection} and writes the choice to the viewer shell via
 * `data-density`, which colophon's tokens respond to.
 */
export function CphPdfDensity({ className }: Readonly<CphPdfDensityProps>) {
  const { density, setDensity } = useCphPdfViewerPrefs();

  return (
    <CphDensitySelection
      density={density}
      onDensityChange={setDensity}
      {...(className === undefined ? {} : { className })}
    />
  );
}
