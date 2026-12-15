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
      // A function value in a cell is a data mistake; the name is the most
      // useful (and S6551-safe) text we can show for it.
      return value.name.length > 0 ? value.name : "function";
    default: {
      // string | number | boolean | bigint | symbol — all convert safely.
      // The cast states the narrowed type for analyzers that do not track
      // the switch's typeof narrowing (S6551).
      const primitive = value as string | number | boolean | bigint | symbol;
      return String(primitive);
    }
  }
}
