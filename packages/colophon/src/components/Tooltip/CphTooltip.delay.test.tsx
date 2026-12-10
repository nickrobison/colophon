import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CphButton } from "../Button/CphButton";
import { CphTooltip } from "./CphTooltip";

// React Aria keeps a module-level "warmed up" flag: once any tooltip in the
// module has opened, the next one opens without its delay until a cooldown
// elapses. Isolating this test in its own file gives it a fresh module, so the
// default open delay is observable with fake timers. Keep one opening per file.
function renderTooltip() {
  render(
    <CphTooltip content="Open the graph explorer">
      <CphButton variant="icon" aria-label="Graph explorer">
        <span aria-hidden>◎</span>
      </CphButton>
    </CphTooltip>,
  );
  return screen.getByRole("button", { name: "Graph explorer" });
}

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
    expect(screen.queryByRole("tooltip")).toBeNull();

    act(() => vi.advanceTimersByTime(1));
    expect(screen.queryByRole("tooltip")).not.toBeNull();
  });
});
