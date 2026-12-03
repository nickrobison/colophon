import { annotationKey, type AnnotationRef, type PageRef, type PdfRect } from "@embedpdf/react";

import type { CphPdfAnnotation, CphPdfAnnotationRect } from "./annotationsContext";

/**
 * A box in page space with a top-left origin and y growing downward, as
 * several engine kinds expose their `rect` (`PageBox`).
 */
export interface CphPdfAnnotationBoxRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** Page geometry the mapper needs: display index and crop height in points. */
export interface CphPdfPageFrame {
  readonly index: number;
  readonly height: number;
}

/**
 * Structural view of the engine annotation this mapper reads. Every engine
 * kind carries `ref`/`subtype`/`page`; `contents`, `color` and `rect` are
 * probed so kinds without them (links, widgets) still map. The engine union
 * is assignable to this, so no cast is needed at the call site.
 */
export interface CphPdfAnnotationInput {
  readonly ref: AnnotationRef;
  readonly subtype: string;
  readonly page: PageRef;
  readonly contents?: string | null;
  readonly color?: string | null;
  readonly rect?: PdfRect | CphPdfAnnotationBoxRect;
}

/**
 * Maps an engine annotation onto the stable Colophon shape (internal;
 * exported for tests). `id` is the engine's canonical `annotationKey`
 * (`obj:42` / `base:<page>:<i>`) so ids never collide; `page` resolves to the
 * 0-based display index, falling back to 0 when the page ref is unknown.
 *
 * `rect` normalizes the engine's two rect conventions onto
 * `{x, y, width, height}` with the origin at the page's bottom-left corner
 * (PDF user space, y-up), matching `CphPdfAnnotationRect`: the file-space
 * `{left, bottom, right, top}` reads across directly, while the page-space
 * top-left box flips using the page's crop height.
 */
export function toCphPdfAnnotation(
  annotation: CphPdfAnnotationInput,
  resolvePage: (page: PageRef) => CphPdfPageFrame,
): CphPdfAnnotation {
  const frame = resolvePage(annotation.page);
  const rect = annotation.rect;
  const next: CphPdfAnnotation = {
    id: annotationKey(annotation.ref),
    kind: annotation.subtype,
    page: frame.index,
    text: annotation.contents ?? null,
    color: annotation.color ?? null,
  };
  return rect === undefined ? next : { ...next, rect: toCphPdfRect(rect, frame) };
}

function toCphPdfRect(
  rect: PdfRect | CphPdfAnnotationBoxRect,
  frame: CphPdfPageFrame,
): CphPdfAnnotationRect {
  if ("left" in rect) {
    return {
      x: rect.left,
      y: rect.bottom,
      width: rect.right - rect.left,
      height: rect.top - rect.bottom,
    };
  }
  return {
    x: rect.x,
    y: frame.height - (rect.y + rect.height),
    width: rect.width,
    height: rect.height,
  };
}
