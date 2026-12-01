import { createContext, useContext } from "react";

/**
 * Annotation persistence contract (issue #126). Backend-agnostic: consumers
 * supply load/save, package ships default + hook. Engine types never leak out.
 */

export type CphPdfAnnotationStatus = "loading" | "ready" | "error";

export type CphPdfAnnotationAutoSave = "debounced" | "manual" | "none";

export interface CphPdfAnnotationRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Stable Colophon annotation shape. Engine annotations map onto this; the
 * public API never sees EmbedPDF types.
 */
export interface CphPdfAnnotation {
  id: string;
  kind: string;
  /** 0-based page index. */
  page: number;
  /**
   * Placement in page points, origin at the bottom-left of the page (PDF
   * user space, y-up): `x`/`y` name the lower-left corner.
   */
  rect?: CphPdfAnnotationRect;
  /** Note text, when the PDF carries one. */
  text: string | null;
  /** Color as written in the PDF, when present. */
  color: string | null;
}

export interface CphPdfAnnotationAdapter {
  load(documentId: string): Promise<readonly CphPdfAnnotation[]>;
  save(documentId: string, annotations: readonly CphPdfAnnotation[]): Promise<void>;
  /** Persist cadence; defaults to a debounced save. */
  autoSave?: CphPdfAnnotationAutoSave | undefined;
}

export interface CphPdfAnnotations {
  annotations: readonly CphPdfAnnotation[];
  status: CphPdfAnnotationStatus;
  dirty: boolean;
  save: () => Promise<void>;
  rollback: () => void;
}

export const CphPdfAnnotationsContext = createContext<CphPdfAnnotations | null>(null);

/**
 * Reads the annotation list state. Throws outside a
 * {@link CphPdfAnnotationsProvider} (which the viewer mounts when ready).
 */
export function useCphPdfAnnotations(): CphPdfAnnotations {
  const value = useContext(CphPdfAnnotationsContext);
  if (value === null) {
    throw new Error("useCphPdfAnnotations must be used inside <CphPdfAnnotationsProvider>.");
  }
  return value;
}
