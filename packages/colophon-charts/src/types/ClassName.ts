import type { ClassNameOrFunction } from "react-aria-components";

/**
 * A class name accepted by the shared react-aria-components binding.
 *
 * Props that are forwarded to DOM elements use `string`; props forwarded to a
 * react-aria-components component (or stored on an object typed for one) use
 * `CphClassName`, because `className?: string` on such a component is widened
 * to `string | ((renderProps) => string)` and a plain `string` does not fit.
 */
export type CphClassName<T = unknown> = ClassNameOrFunction<T>;
