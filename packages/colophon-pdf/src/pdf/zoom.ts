export const DEFAULT_MIN_ZOOM = 0.75;
export const DEFAULT_MAX_ZOOM = 1.5;

// EmbedPDF's round zoom levels (its internal ZOOM_STEPS, not exported): about
// 1.25×–1.5× apart, as in Acrobat and the browsers' PDF viewers. Controlled
// zoomIn/zoomOut need the next level without moving the stage first, so the
// ladder lives here rather than being duplicated at call sites.
export const MIN_SUPPORTED_ZOOM = 0.05;
export const MAX_SUPPORTED_ZOOM = 64;

export const ZOOM_STEPS = [
  MIN_SUPPORTED_ZOOM,
  0.1,
  0.15,
  0.2,
  0.25,
  1 / 3,
  0.5,
  2 / 3,
  0.75,
  1,
  1.25,
  1.5,
  2,
  3,
  4,
  6,
  8,
  12,
  16,
  24,
  32,
  48,
  MAX_SUPPORTED_ZOOM,
] as const;
