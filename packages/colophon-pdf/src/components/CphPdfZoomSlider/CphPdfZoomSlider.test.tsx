import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { CphPdfViewerPrefsProvider } from "../../pdf/viewerPrefs";
import { createMockStageState, type MockStageState } from "../../test/mockViewer";
import { CphPdfZoomSlider } from "./CphPdfZoomSlider";

const mocks = vi.hoisted(() => {
  const stage = {
    getZoomLevel: vi.fn(),
    zoomTo: vi.fn(),
    zoomIn: vi.fn(),
    zoomOut: vi.fn(),
  };
  return {
    stage,
    stageState: null as unknown as MockStageState,
    interactionState: { activeToolId: "pointer" as string | null, tools: [] as unknown[] },
  };
});

vi.mock("@embedpdf/react", () => ({
  useStage: () => mocks.stage,
  useStageState: (select?: (state: unknown) => unknown) =>
    select ? select(mocks.stageState) : mocks.stageState,
  useInteraction: () => ({
    hasTool: vi.fn(() => true),
    registerTool: vi.fn(() => () => {}),
    activateTool: vi.fn(),
    getActiveToolId: vi.fn(() => "pointer"),
  }),
  useInteractionState: (select?: (state: unknown) => unknown) =>
    select ? select(mocks.interactionState) : mocks.interactionState,
}));

type SliderProps = Parameters<typeof CphPdfZoomSlider>[0];

function renderSlider(props: SliderProps = {}) {
  return render(
    <CphPdfViewerPrefsProvider>
      <CphPdfZoomSlider {...props} />
    </CphPdfViewerPrefsProvider>,
  );
}

function sliderInput(): HTMLInputElement {
  return screen.getByRole("slider") as HTMLInputElement;
}

beforeEach(() => {
  mocks.stageState = createMockStageState();
  mocks.stage.getZoomLevel.mockReset();
  mocks.stage.getZoomLevel.mockImplementation(() => mocks.stageState.zoomLevel);
  mocks.stage.zoomTo.mockClear();
});

describe("CphPdfZoomSlider", () => {
  it("exposes the current level with the viewer's bounds and a name", () => {
    renderSlider();

    // Accessible name comes through the Slider's label plumbing, not a raw
    // `aria-label` on the range input.
    expect(screen.getByRole("slider", { name: "Zoom" })).toBe(sliderInput());
    const slider = sliderInput();
    expect(slider.min).toBe("75");
    expect(slider.max).toBe("150");
    expect(slider.step).toBe("5");
    expect(slider.value).toBe("100");
    // The bubble mirrors the level without joining the accessibility tree.
    expect(screen.getByText("100%")).toHaveAttribute("aria-hidden", "true");
  });

  it("steps the level by the default 5% with the arrow keys", async () => {
    const user = userEvent.setup();
    renderSlider();

    sliderInput().focus();
    await user.keyboard("{ArrowRight}");

    expect(mocks.stage.zoomTo).toHaveBeenCalledWith(1.05);
  });

  it("maps a scrubbed percentage back to a zoom factor", () => {
    renderSlider();

    fireEvent.change(sliderInput(), { target: { value: "130" } });

    expect(mocks.stage.zoomTo).toHaveBeenCalledWith(1.3);
  });

  it("honors a custom step, bounds, and label", async () => {
    const user = userEvent.setup();
    renderSlider({ minZoom: 1, maxZoom: 2, step: 0.25, label: "Page zoom" });

    expect(screen.getByRole("slider", { name: "Page zoom" })).toBe(sliderInput());
    const slider = sliderInput();
    expect(slider.min).toBe("100");
    expect(slider.max).toBe("200");
    expect(slider.step).toBe("25");

    slider.focus();
    await user.keyboard("{ArrowRight}");
    expect(mocks.stage.zoomTo).toHaveBeenCalledWith(1.25);
  });

  it("clamps a stage level outside the slider's bounds", () => {
    mocks.stageState = createMockStageState({ zoomLevel: 2 });
    renderSlider({ maxZoom: 1.5 });

    expect(sliderInput().value).toBe("150");
  });

  it("reports through onZoomChange instead of moving a controlled stage", () => {
    const onZoomChange = vi.fn();
    render(
      <CphPdfViewerPrefsProvider zoom={1.2} onZoomChange={onZoomChange}>
        <CphPdfZoomSlider />
      </CphPdfViewerPrefsProvider>,
    );
    // Controlled mount pushes the prop into the stage; that is not a drag.
    mocks.stage.zoomTo.mockClear();

    expect(sliderInput().value).toBe("120");
    fireEvent.change(sliderInput(), { target: { value: "140" } });

    expect(onZoomChange).toHaveBeenCalledWith(1.4);
    expect(mocks.stage.zoomTo).not.toHaveBeenCalled();
  });
});
