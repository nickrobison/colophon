import { act, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { renderTooltip } from "./testUtils";

describe("CphTooltip open delay", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("waits for the default 300ms before opening on hover", () => {
    vi.useFakeTimers();
    const trigger = renderTooltip();
    // Pointer modality must be active before React Aria treats this as a hover.
    fireEvent.pointerMove(document.body);
    fireEvent.pointerEnter(trigger);

    act(() => vi.advanceTimersByTime(299));
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

    act(() => vi.advanceTimersByTime(1));
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
  });
});
