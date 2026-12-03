/**
 * Composes a base class name with an optional incoming string.
 *
 * Consumers of this helper only pass string class names, so the result is
 * always a plain `string` — safe to assign to a DOM `className`. The type is
 * deliberately narrower than React Aria's `ClassNameOrFunction` because a
 * callback input would need a render context we don't have here.
 *
 * - `undefined` → returns the base class unchanged.
 * - string → returns `"base incoming"`.
 */
export function composeClassName(base: string, incoming: string | undefined): string {
  if (incoming === undefined) {
    return base;
  }
  return `${base} ${incoming}`;
}
