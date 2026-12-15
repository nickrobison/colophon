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
  switch (typeof value) {
    case "object":
      return JSON.stringify(value);
    case "function":
      return String(value);
    default:
      // string | number | boolean | bigint | symbol — all convert safely.
      return String(value);
  }
}
