import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createMockStageState, type MockStageState } from "../../test/mockViewer";
import { CphPdfRotate } from "./CphPdfRotate";

const mocks = vi.hoisted(() => ({
  stage: { rotateViewBy: vi.fn(), setViewRotation: vi.fn() },
  stageState: null as unknown as MockStageState,
}));

vi.mock("@embedpdf/react", () => ({
  useStage: () => mocks.stage,
  useStageState: (select?: (state: unknown) => unknown) =>
    select ? select(mocks.stageState) : mocks.stageState,
}));

beforeEach(() => {
  mocks.stage.setViewRotation.mockClear();
  mocks.stage.rotateViewBy.mockClear();
  mocks.stageState = createMockStageState({ viewRotation: 0 });
});

function renderRotate(props: Record<string, unknown> = {}) {
  return render(<CphPdfRotate {...props} />);
}

describe("CphPdfRotate", () => {
  it("renders the current rotation with a polite live region", () => {
    mocks.stageState = createMockStageState({ viewRotation: 90 });
    renderRotate();
    const readout = screen.getByRole("status");
    expect(readout).toHaveTextContent("90°");
    expect(readout).toHaveAttribute("aria-live", "polite");
  });

  it("rotates clockwise via the button and writes the stage rotation", async () => {
    const user = userEvent.setup();
    renderRotate();
    await user.click(screen.getByRole("button", { name: "Rotate clockwise" }));
    expect(mocks.stage.rotateViewBy).toHaveBeenCalledWith(90);
  });

  it("rotates counter-clockwise via the button (0 → 270)", async () => {
    const user = userEvent.setup();
    renderRotate();
    await user.click(screen.getByRole("button", { name: "Rotate counter-clockwise" }));
    expect(mocks.stage.rotateViewBy).toHaveBeenCalledWith(-90);
  });

  it("supports the R and Shift+R keyboard shortcuts", () => {
    renderRotate();
    fireEvent.keyDown(document, { key: "r" });
    expect(mocks.stage.rotateViewBy).toHaveBeenCalledWith(90);
    fireEvent.keyDown(document, { key: "R", shiftKey: true });
    expect(mocks.stage.rotateViewBy).toHaveBeenLastCalledWith(-90);
  });

  it("ignores the R shortcut with Ctrl held", () => {
    renderRotate();
    fireEvent.keyDown(document, { key: "r", ctrlKey: true });
    expect(mocks.stage.rotateViewBy).not.toHaveBeenCalled();
  });

  it("ignores the R shortcut while typing in a text field", () => {
    renderRotate();
    const input = document.createElement("input");
    document.body.appendChild(input);
    input.focus();
    fireEvent.keyDown(input, { key: "r" });
    expect(mocks.stage.rotateViewBy).not.toHaveBeenCalled();
  });

  it("ignores the R shortcut while a select is focused", () => {
    renderRotate();
    const select = document.createElement("select");
    document.body.appendChild(select);
    select.focus();
    fireEvent.keyDown(select, { key: "r" });
    expect(mocks.stage.rotateViewBy).not.toHaveBeenCalled();
  });

  it("does not register the R shortcut when keyboardShortcuts is false", () => {
    renderRotate({ keyboardShortcuts: false });
    fireEvent.keyDown(document, { key: "r" });
    expect(mocks.stage.rotateViewBy).not.toHaveBeenCalled();
  });

  it("supports a controlled rotation and reports changes", async () => {
    const user = userEvent.setup();
    const onRotationChange = vi.fn();
    renderRotate({ rotation: 0, onRotationChange });
    expect(screen.getByRole("status")).toHaveTextContent("0°");

    await user.click(screen.getByRole("button", { name: "Rotate clockwise" }));
    expect(onRotationChange).toHaveBeenCalledWith(90);
    expect(mocks.stage.setViewRotation).toHaveBeenCalledWith(0); // controlled prop unchanged

    // Controlled push-down: the prop change reaches the stage.
    const { rerender } = renderRotate({ rotation: 90, onRotationChange });
    rerender(<CphPdfRotate rotation={180} onRotationChange={onRotationChange} />);
    expect(mocks.stage.setViewRotation).toHaveBeenLastCalledWith(180);
  });
});
