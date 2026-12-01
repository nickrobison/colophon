import { useCphPdfAnnotations } from "../../pdf/annotationsContext";

export interface CphPdfSaveStateProps {
  /** Announced when every change reached the adapter. Default: "All changes saved." */
  savedMessage?: string;
  /** Announced while the annotation list holds unsaved changes. */
  dirtyMessage?: string;
}

/**
 * Save-state indicator: "All changes saved." / "Unsaved changes." via polite
 * `aria-live`. Save-button enablement semantics live in the consumer's button:
 * `disabled` unless `useCphPdfAnnotations().dirty` is true.
 */
export function CphPdfSaveState({
  savedMessage = "All changes saved.",
  dirtyMessage = "Unsaved changes.",
}: Readonly<CphPdfSaveStateProps>) {
  const { status, dirty } = useCphPdfAnnotations();

  if (status !== "ready") return null;

  return (
    <p className="cph-pdf-save-state" role="status" aria-live="polite">
      {dirty ? dirtyMessage : savedMessage}
    </p>
  );
}
