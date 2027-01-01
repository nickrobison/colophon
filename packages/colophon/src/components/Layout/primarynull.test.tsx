import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("react", async () => {
  const actual = await vi.importActual<typeof import("react")>("react");
  let n = 0;
  return {
    ...actual,
    useRef: () => {
      n += 1;
      const isNull = n % 2 === 0; // primaryRef (even) null
      const nonNull = {
        getBoundingClientRect: () => ({
          width: 1000,
          height: 0,
          top: 0,
          left: 0,
          right: 1000,
          bottom: 0,
        }),
      };
      const ref = {};
      Object.defineProperty(ref, "current", {
        get() {
          return isNull ? null : (nonNull as unknown as HTMLDivElement);
        },
        set() {
          /* ignore React assignment */
        },
      });
      return ref;
    },
  };
});

import { CphSplitPane } from "./CphSplitPane";

const DIVIDER_NAME = "Editor split";

describe("primarynull", () => {
  it("does not crash on pointer move", () => {
    render(
      <CphSplitPane
        aria-label={DIVIDER_NAME}
        primary={<div>Primary</div>}
        secondary={<div>Secondary</div>}
      />,
    );
    const divider = screen.getByRole("slider", { name: DIVIDER_NAME });
    fireEvent(
      divider,
      new MouseEvent("pointerdown", { clientX: 0, bubbles: true, cancelable: true }),
    );
    expect(divider).toHaveAttribute("data-dragging");
    let thrown = null;
    try {
      fireEvent(
        divider,
        new MouseEvent("pointermove", { clientX: 100, bubbles: true, cancelable: true }),
      );
    } catch (e) {
      thrown = e;
    }
    expect(thrown).toBeNull();
  });
});
