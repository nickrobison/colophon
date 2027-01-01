import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useControllableState, type UseControllableStateOptions } from "./useControllableState";

describe("useControllableState", () => {
  it("passes the controlled value through and setValue does not change it", () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useControllableState<boolean>({ value: false, onChange }));
    expect(result.current.value).toBe(false);
    act(() => {
      result.current.setValue(true);
    });
    expect(onChange).toHaveBeenCalledWith(true);
    expect(result.current.value).toBe(false);
  });

  it("seeds internal state from defaultValue in uncontrolled mode", () => {
    const { result } = renderHook(() => useControllableState<boolean>({ defaultValue: true }));
    expect(result.current.value).toBe(true);
    act(() => {
      result.current.setValue(false);
    });
    expect(result.current.value).toBe(false);
  });

  it("notifies onChange in uncontrolled mode when setValue is invoked", () => {
    const onChange = vi.fn();
    const { result } = renderHook(() =>
      useControllableState<boolean>({ defaultValue: false, onChange }),
    );
    act(() => {
      result.current.setValue(true);
    });
    expect(onChange).toHaveBeenCalledWith(true);
    expect(result.current.value).toBe(true);
  });

  it("notifies onChange in controlled mode with the next value", () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useControllableState<number>({ value: 1, onChange }));
    act(() => {
      result.current.setValue(2);
    });
    expect(onChange).toHaveBeenCalledWith(2);
    expect(result.current.value).toBe(1);
  });

  it("does not mutate internal state while controlled", () => {
    const onChange = vi.fn();
    const { result, rerender } = renderHook<
      ReturnType<typeof useControllableState<number>>,
      { value?: number; defaultValue?: number }
    >(
      ({ value, defaultValue }) =>
        useControllableState<number>({
          ...(value !== undefined ? { value } : {}),
          ...(defaultValue !== undefined ? { defaultValue } : {}),
          onChange,
        }),
      { initialProps: { value: 1, defaultValue: 1 } },
    );
    expect(result.current.value).toBe(1);
    act(() => {
      result.current.setValue(2);
    });
    expect(onChange).toHaveBeenCalledWith(2);
    expect(result.current.value).toBe(1);
    // Switch to uncontrolled: internal state must still hold the seed, not the
    // value pushed through setValue while controlled.
    rerender({ defaultValue: 1 });
    expect(result.current.value).toBe(1);
  });

  it("rejects uncontrolled usage without defaultValue", () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    // @ts-expect-error -- defaultValue is required when value is omitted.
    const options: UseControllableStateOptions<boolean> = {};
    expect(() => renderHook(() => useControllableState<boolean>(options))).toThrow(
      "useControllableState: pass `defaultValue` when `value` is omitted (uncontrolled mode).",
    );
    consoleError.mockRestore();
  });
});
