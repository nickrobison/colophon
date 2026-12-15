/**
 * Maps a slider change value to a zoom factor: a bare percentage, the first
 * entry of a values array (multi-thumb), or null when the value carries no
 * percentage.
 */
export function zoomFromSliderValue(value: number | number[] | undefined): number | null {
  const next = Array.isArray(value) ? value[0] : value;
  if (next === undefined) return null;
  return next / 100;
}

/**
 * The thumb bubble percentage: the first thumb value, falling back to the
 * current level when the thumb has no values.
 */
export function thumbPercent(values: number[] | undefined, currentPercent: number): number {
  return Math.round(values?.[0] ?? currentPercent);
}

/**
 * Applies a slider change value to the zoom through `setZoom`. Values
 * that carry no percentage are ignored.
 */
export function setZoomFromSliderValue(
  value: number | number[] | undefined,
  setZoom: (zoom: number) => void,
): void {
  const zoom = zoomFromSliderValue(value);
  if (zoom === null) return;
  setZoom(zoom);
}
