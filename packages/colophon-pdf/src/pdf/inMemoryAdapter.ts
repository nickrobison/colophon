import type { CphPdfAnnotation, CphPdfAnnotationAdapter } from "./annotationsContext";

/**
 * Default persistence backend. In-memory per document id; consumers swap for
 * remote impl via `CphPdfAnnotationsProvider`'s `adapter` prop.
 */
export class InMemoryAdapter implements CphPdfAnnotationAdapter {
  private readonly store = new Map<string, CphPdfAnnotation[]>();

  async load(documentId: string): Promise<readonly CphPdfAnnotation[]> {
    const stored = this.store.get(documentId);
    return stored ? [...stored] : [];
  }

  async save(documentId: string, annotations: readonly CphPdfAnnotation[]): Promise<void> {
    this.store.set(documentId, [...annotations]);
  }
}
