import type { ClassNameOrFunction } from "react-aria-components";

/**
 * Composes a base class name with an incoming `className` value that may be
 * a plain string, a React Aria render-props callback, or `undefined`.
 *
 * React Aria components accept `className` as either a string or a function
 * `(renderProps) => string`. When a function is interpolated into a template
 * literal it is stringified to its source text (e.g. `"cph-field function(){…}"`),
 * which is the bug this helper prevents.
 *
 * - `undefined` (or an empty string) → returns the base class unchanged.
 * - string → returns `"base incoming"`.
 * - function → returns a new function that calls the incoming callback with
 *   the render props and prepends the base class to the result.
 *
 * The overloads keep call sites typed: when the incoming value is a string
 * or `undefined` the result is a string (usable as a plain `className`),
 * and when the incoming value is a function the result stays a function
 * (usable as a React Aria `className`).
 */
export function composeClassName(base: string, incoming: string | undefined): string;
export function composeClassName<T>(
  base: string,
  incoming: ClassNameOrFunction<T> | undefined,
): ClassNameOrFunction<T>;
export function composeClassName<T>(
  base: string,
  incoming: ClassNameOrFunction<T> | string | undefined,
): string | ClassNameOrFunction<T> {
  if (incoming === undefined || incoming === "") {
    return base;
  }
  if (typeof incoming === "string") {
    return `${base} ${incoming}`;
  }
  return (values: T & { defaultClassName: string | undefined }) => `${base} ${incoming(values)}`;
}
