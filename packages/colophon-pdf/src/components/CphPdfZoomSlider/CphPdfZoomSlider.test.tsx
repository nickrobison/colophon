import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { CphPdfViewerPrefsProvider } from "../../pdf/viewerPrefs";
import { createMockStageState, type MockStageState } from "../../test/mockViewer";
import { CphPdfZoomSlider } from "./CphPdfZoomSlider";
import { setZoomFromSliderValue, thumbPercent, zoomFromSliderValue } from "./zoomSliderValue";

const mocks = vi.hoisted(() => ({
  stage: {
    getZoomLevel: vi.fn(),
    zoomTo: vi.fn(),
    zoomIn: vi.fn(),
    zoomOut: vi.fn(),
  },
  stageState: null as unknown as MockStageState,
}));

vi.mock("@embedpdf/react", async () => {
  const { embedPdfReactMock } = await import("../../test/embedPdfReact");
  return embedPdfReactMock(mocks);
});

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

  it("maps slider change values (bare, array, missing) to zoom factors", () => {
    expect(zoomFromSliderValue(130)).toBe(1.3);
    expect(zoomFromSliderValue([130])).toBe(1.3);
    expect(zoomFromSliderValue([])).toBeNull();
    expect(zoomFromSliderValue(undefined)).toBeNull();
  });

  it("ignores slider values that carry no percentage", () => {
    const setZoom = vi.fn();
    setZoomFromSliderValue([], setZoom);
    setZoomFromSliderValue(undefined, setZoom);
    expect(setZoom).not.toHaveBeenCalled();
  });

  it("applies a slider value to the zoom", () => {
    const setZoom = vi.fn();
    setZoomFromSliderValue(130, setZoom);
    expect(setZoom).toHaveBeenCalledWith(1.3);
    setZoomFromSliderValue([130], setZoom);
    expect(setZoom).toHaveBeenLastCalledWith(1.3);
  });

  it("falls back to the current percent when the thumb has no values", () => {
    expect(thumbPercent([], 100)).toBe(100);
    expect(thumbPercent(undefined, 100)).toBe(100);
    expect(thumbPercent([130], 100)).toBe(130);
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
