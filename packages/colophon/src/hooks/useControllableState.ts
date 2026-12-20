import { useState } from "react";

interface UseControllableStateBaseOptions<T> {
  /** Invoked with the next value on every `setValue`, in both controlled and uncontrolled usage. */
  readonly onChange?: (next: T) => void;
}

/**
 * Options for {@link useControllableState}.
 *
 * Convention: pass `undefined` (omit the option) to mean uncontrolled; `null`
 * is a valid value only when the component's cleared state is null. Either
 * `value` (controlled) or `defaultValue` (uncontrolled) is required.
 */
export type UseControllableStateOptions<T> =
  | (UseControllableStateBaseOptions<T> & {
      /** Controlled value. When provided, the hook never mutates internal state. */
      readonly value: T;
      /** Optional initial value for the internal state; ignored while controlled. */
      readonly defaultValue?: T;
    })
  | (UseControllableStateBaseOptions<T> & {
      /** Omit to manage state internally, seeded from `defaultValue`. */
      readonly value?: undefined;
      /** Required initial value for the internal state when `value` is omitted. */
      readonly defaultValue: T;
    });

/**
 * Return type for {@link useControllableState}.
 */
export interface UseControllableStateResult<T> {
  /** Effective value: the controlled `value` when provided, else the internal state. */
  readonly value: T;
  /** Updates the internal state in uncontrolled mode; always notifies `onChange`. */
  readonly setValue: (next: T) => void;
}

/**
 * Tracks a value that a consumer may control externally.
 *
 * Mode detection follows the convention: pass `undefined` (omit the
 * option) to mean uncontrolled; `null` is a valid value only when the
 * component's cleared state is null.
 *
 * - Controlled: pass `value` (with an optional `onChange`). `setValue`
 *   never mutates internal state in this mode.
 * - Uncontrolled: omit `value` and seed the internal state with
 *   `defaultValue`.
 * - `setValue` always invokes `onChange` (when provided) with the next
 *   value, in both controlled and uncontrolled usage.
 *
 * @example
 * ```tsx
 * // Uncontrolled: the hook owns the state, seeded from defaultValue.
 * const { value, setValue } = useControllableState<number>({
 *   defaultValue: 0,
 *   onChange: (next) => console.log(next),
 * });
 *
 * // Controlled: the consumer owns the value.
 * const { value, setValue } = useControllableState<boolean>({
 *   value: expanded,
 *   onChange: (next) => onExpandedChange?.(next),
 * });
 * ```
 */
export function useControllableState<T>(
  options: UseControllableStateOptions<T>,
): UseControllableStateResult<T> {
  const { value, defaultValue, onChange } = options;
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<T | undefined>(defaultValue);
  if (!isControlled && defaultValue === undefined) {
    throw new Error(
      "useControllableState: pass `defaultValue` when `value` is omitted (uncontrolled mode).",
    );
  }
  // Uncontrolled usage must pass `defaultValue`, so the internal state is
  // always defined there.
  const currentValue: T = isControlled ? value : (internalValue as T);
  const setValue = (next: T) => {
    if (!isControlled) {
      setInternalValue(next);
    }
    onChange?.(next);
  };
  return { value: currentValue, setValue };
}
