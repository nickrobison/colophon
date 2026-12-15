/** @packageDocumentation Safe text conversion for table cell values. */

/**
 * Converts an arbitrary cell value to display text.
 *
 * Avoids `Object.prototype.toString` for plain objects, which would render as
 * `"[object Object]"`; objects are serialized as JSON instead.
 */
export function toCellText(value: unknown): string {
  if (value === null || value === undefined) {
    return "";
  }
  if (typeof value === "object") {
    return JSON.stringify(value);
  }
  return String(value);
}
