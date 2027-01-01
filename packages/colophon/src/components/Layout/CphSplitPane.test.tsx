import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CphSplitPane } from "./CphSplitPane";

const DIVIDER_NAME = "Editor split";

function renderSplitPane(
  options:
    | { primaryPercent?: number; minPrimaryPercent?: number; maxPrimaryPercent?: number }
    | undefined = {},
) {
  const onPrimaryPercentChange = vi.fn();
  const primaryPercent = options?.primaryPercent;
  const minPrimaryPercent = options?.minPrimaryPercent;
  const maxPrimaryPercent = options?.maxPrimaryPercent;
  render(
    <CphSplitPane
      aria-label={DIVIDER_NAME}
      onPrimaryPercentChange={onPrimaryPercentChange}
      primary={<div>Primary</div>}
      secondary={<div>Secondary</div>}
      {...(primaryPercent === undefined ? {} : { primaryPercent })}
      {...(minPrimaryPercent === undefined ? {} : { minPrimaryPercent })}
      {...(maxPrimaryPercent === undefined ? {} : { maxPrimaryPercent })}
    />,
  );
  const divider = screen.getByRole("slider", { name: DIVIDER_NAME });
  const container = document.querySelector(".cph-split-pane") as HTMLElement;
  const primaryPane = document.querySelector(".cph-split-pane__primary") as HTMLElement;
  return { divider, container, primaryPane, onPrimaryPercentChange };
}

describe("CphSplitPane", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders both panes with an accessible vertical separator", () => {
    render(
      <CphSplitPane
        primary={<div>Primary</div>}
        secondary={<div>Secondary</div>}
        aria-label={DIVIDER_NAME}
      />,
    );
    expect(screen.getByText("Primary")).toBeInTheDocument();
    expect(screen.getByText("Secondary")).toBeInTheDocument();
    const divider = screen.getByRole("slider", { name: DIVIDER_NAME });
    expect(divider).toHaveAttribute("aria-orientation", "vertical");
    expect(divider).toHaveAttribute("aria-valuemin", "15");
    expect(divider).toHaveAttribute("aria-valuemax", "70");
    expect(divider).toHaveAttribute("aria-valuenow", "50");
  });

  it("defaults the primary pane to 50 percent", () => {
    const { divider, primaryPane } = renderSplitPane();
    expect(divider).toHaveAttribute("aria-valuenow", "50");
    expect(primaryPane.style.flexBasis).toBe("50%");
  });

  it("respects a controlled primary percent", () => {
    const { divider, primaryPane } = renderSplitPane({ primaryPercent: 42 });
    expect(divider).toHaveAttribute("aria-valuenow", "42");
    expect(primaryPane.style.flexBasis).toBe("42%");
  });

  it("maps divider drag clientX to a clamped percent and reports via onChange", () => {
    const { divider, container, primaryPane, onPrimaryPercentChange } = renderSplitPane({
      primaryPercent: 30,
    });
    vi.spyOn(container, "getBoundingClientRect").mockReturnValue({
      width: 1000,
      height: 0,
      top: 0,
      left: 0,
      right: 1000,
      bottom: 0,
    } as DOMRect);
    vi.spyOn(primaryPane, "getBoundingClientRect").mockReturnValue({
      width: 300,
      height: 0,
      top: 0,
      left: 0,
      right: 300,
      bottom: 0,
    } as DOMRect);

    fireEvent(
      divider,
      new MouseEvent("pointerdown", { clientX: 300, bubbles: true, cancelable: true }),
    );
    fireEvent(
      divider,
      new MouseEvent("pointermove", { clientX: 600, bubbles: true, cancelable: true }),
    );
    expect(onPrimaryPercentChange).toHaveBeenLastCalledWith(60);

    fireEvent(
      divider,
      new MouseEvent("pointermove", { clientX: 950, bubbles: true, cancelable: true }),
    );
    expect(onPrimaryPercentChange).toHaveBeenLastCalledWith(70);

    fireEvent(divider, new MouseEvent("pointerup", { bubbles: true, cancelable: true }));
  });

  it("steps the split with arrow keys and clamps at the bounds", () => {
    const { divider, onPrimaryPercentChange } = renderSplitPane({ primaryPercent: 68 });
    fireEvent.keyDown(divider, { key: "ArrowRight" });
    expect(onPrimaryPercentChange).toHaveBeenLastCalledWith(70);

    fireEvent.keyDown(divider, { key: "ArrowLeft" });
    expect(onPrimaryPercentChange).toHaveBeenLastCalledWith(63);
  });

  it("moves the split with Home/End and clamps to custom bounds", () => {
    const { divider, onPrimaryPercentChange } = renderSplitPane({
      primaryPercent: 50,
      minPrimaryPercent: 20,
      maxPrimaryPercent: 60,
    });
    fireEvent.keyDown(divider, { key: "ArrowRight" });
    expect(onPrimaryPercentChange).toHaveBeenLastCalledWith(55);

    fireEvent.keyDown(divider, { key: "End" });
    expect(onPrimaryPercentChange).toHaveBeenLastCalledWith(60);

    fireEvent.keyDown(divider, { key: "Home" });
    expect(onPrimaryPercentChange).toHaveBeenLastCalledWith(20);
  });

  it("clamps divider drag to custom min and max bounds", () => {
    const { divider, container, primaryPane, onPrimaryPercentChange } = renderSplitPane({
      primaryPercent: 50,
      minPrimaryPercent: 20,
      maxPrimaryPercent: 60,
    });
    vi.spyOn(container, "getBoundingClientRect").mockReturnValue({
      width: 1000,
      height: 0,
      top: 0,
      left: 0,
      right: 1000,
      bottom: 0,
    } as DOMRect);
    vi.spyOn(primaryPane, "getBoundingClientRect").mockReturnValue({
      width: 500,
      height: 0,
      top: 0,
      left: 0,
      right: 500,
      bottom: 0,
    } as DOMRect);

    fireEvent(
      divider,
      new MouseEvent("pointerdown", { clientX: 500, bubbles: true, cancelable: true }),
    );
    fireEvent(
      divider,
      new MouseEvent("pointermove", { clientX: 900, bubbles: true, cancelable: true }),
    );
    expect(onPrimaryPercentChange).toHaveBeenLastCalledWith(60);

    fireEvent(divider, new MouseEvent("pointerup", { bubbles: true, cancelable: true }));
  });

  it("ignores pointer move without an active drag", () => {
    const { divider, container, primaryPane, onPrimaryPercentChange } = renderSplitPane({
      primaryPercent: 30,
    });
    vi.spyOn(container, "getBoundingClientRect").mockReturnValue({
      width: 1000,
      height: 0,
      top: 0,
      left: 0,
      right: 1000,
      bottom: 0,
    } as DOMRect);
    vi.spyOn(primaryPane, "getBoundingClientRect").mockReturnValue({
      width: 300,
      height: 0,
      top: 0,
      left: 0,
      right: 300,
      bottom: 0,
    } as DOMRect);

    fireEvent(
      divider,
      new MouseEvent("pointermove", { clientX: 600, bubbles: true, cancelable: true }),
    );
    expect(onPrimaryPercentChange).not.toHaveBeenCalled();
  });

  it("ends the drag on pointer up and ignores later moves", () => {
    const { divider, container, primaryPane, onPrimaryPercentChange } = renderSplitPane({
      primaryPercent: 30,
    });
    vi.spyOn(container, "getBoundingClientRect").mockReturnValue({
      width: 1000,
      height: 0,
      top: 0,
      left: 0,
      right: 1000,
      bottom: 0,
    } as DOMRect);
    vi.spyOn(primaryPane, "getBoundingClientRect").mockReturnValue({
      width: 300,
      height: 0,
      top: 0,
      left: 0,
      right: 300,
      bottom: 0,
    } as DOMRect);

    fireEvent(
      divider,
      new MouseEvent("pointerdown", { clientX: 300, bubbles: true, cancelable: true }),
    );
    fireEvent(
      divider,
      new MouseEvent("pointermove", { clientX: 600, bubbles: true, cancelable: true }),
    );
    expect(onPrimaryPercentChange).toHaveBeenCalledTimes(1);

    fireEvent(divider, new MouseEvent("pointerup", { bubbles: true, cancelable: true }));
    expect(divider).not.toHaveAttribute("data-dragging");

    fireEvent(
      divider,
      new MouseEvent("pointermove", { clientX: 700, bubbles: true, cancelable: true }),
    );
    expect(onPrimaryPercentChange).toHaveBeenCalledTimes(1);
  });

  it("reflects dragging state in data-dragging", () => {
    const { divider } = renderSplitPane();
    expect(divider).not.toHaveAttribute("data-dragging");
    fireEvent(
      divider,
      new MouseEvent("pointerdown", { clientX: 0, bubbles: true, cancelable: true }),
    );
    expect(divider).toHaveAttribute("data-dragging");
  });

  it("does not commit when the container width is zero", () => {
    const { divider, container, primaryPane, onPrimaryPercentChange } = renderSplitPane({
      primaryPercent: 30,
    });
    vi.spyOn(container, "getBoundingClientRect").mockReturnValue({
      width: 0,
      height: 0,
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
    } as DOMRect);
    vi.spyOn(primaryPane, "getBoundingClientRect").mockReturnValue({
      width: 300,
      height: 0,
      top: 0,
      left: 0,
      right: 300,
      bottom: 0,
    } as DOMRect);

    fireEvent(
      divider,
      new MouseEvent("pointerdown", { clientX: 0, bubbles: true, cancelable: true }),
    );
    fireEvent(
      divider,
      new MouseEvent("pointermove", { clientX: 600, bubbles: true, cancelable: true }),
    );
    expect(onPrimaryPercentChange).not.toHaveBeenCalled();
  });

  it("subtracts the primary pane offset when mapping pointer to percent", () => {
    const { divider, container, primaryPane, onPrimaryPercentChange } = renderSplitPane({
      primaryPercent: 30,
    });
    vi.spyOn(container, "getBoundingClientRect").mockReturnValue({
      width: 1000,
      height: 0,
      top: 0,
      left: 0,
      right: 1000,
      bottom: 0,
    } as DOMRect);
    vi.spyOn(primaryPane, "getBoundingClientRect").mockReturnValue({
      width: 300,
      height: 0,
      top: 0,
      left: 100,
      right: 400,
      bottom: 0,
    } as DOMRect);

    fireEvent(
      divider,
      new MouseEvent("pointerdown", { clientX: 100, bubbles: true, cancelable: true }),
    );
    fireEvent(
      divider,
      new MouseEvent("pointermove", { clientX: 600, bubbles: true, cancelable: true }),
    );
    expect(onPrimaryPercentChange).toHaveBeenLastCalledWith(50);
  });

  it("updates the internal percent in uncontrolled mode", () => {
    render(
      <CphSplitPane
        aria-label={DIVIDER_NAME}
        primary={<div>Primary</div>}
        secondary={<div>Secondary</div>}
      />,
    );
    const divider = screen.getByRole("slider", { name: DIVIDER_NAME });
    const primaryPane = document.querySelector(".cph-split-pane__primary") as HTMLElement;
    expect(divider).toHaveAttribute("aria-valuenow", "50");
    fireEvent.keyDown(divider, { key: "ArrowRight" });
    expect(divider).toHaveAttribute("aria-valuenow", "55");
    expect(primaryPane.style.flexBasis).toBe("55%");
  });

  it("prevents default on pointer down", () => {
    const { divider } = renderSplitPane();
    const ev = new MouseEvent("pointerdown", { clientX: 0, bubbles: true, cancelable: true });
    fireEvent(divider, ev);
    expect(ev.defaultPrevented).toBe(true);
  });

  it("prevents default on Home and End", () => {
    const { divider } = renderSplitPane({ primaryPercent: 50 });
    const home = new KeyboardEvent("keydown", { key: "Home", bubbles: true, cancelable: true });
    fireEvent(divider, home);
    expect(home.defaultPrevented).toBe(true);

    const end = new KeyboardEvent("keydown", { key: "End", bubbles: true, cancelable: true });
    fireEvent(divider, end);
    expect(end.defaultPrevented).toBe(true);
  });

  it("prevents default on arrow keys", () => {
    const { divider } = renderSplitPane({ primaryPercent: 50 });
    const ev = new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true });
    fireEvent(divider, ev);
    expect(ev.defaultPrevented).toBe(true);
  });

  it("ignores non-arrow keys", () => {
    const { divider, onPrimaryPercentChange } = renderSplitPane({ primaryPercent: 50 });
    fireEvent.keyDown(divider, { key: "a" });
    expect(onPrimaryPercentChange).not.toHaveBeenCalled();
  });

  it("merges a consumer className onto the container", () => {
    render(
      <CphSplitPane
        primary={<div>Primary</div>}
        secondary={<div>Secondary</div>}
        aria-label={DIVIDER_NAME}
        className="extra"
      />,
    );
    const container = document.querySelector(".cph-split-pane") as HTMLElement;
    expect(container.className).toBe("cph-split-pane extra");
  });

  it("uses the base class when no className is provided", () => {
    render(
      <CphSplitPane
        primary={<div>Primary</div>}
        secondary={<div>Secondary</div>}
        aria-label={DIVIDER_NAME}
      />,
    );
    const container = document.querySelector(".cph-split-pane") as HTMLElement;
    expect(container.className).toBe("cph-split-pane");
  });
});
