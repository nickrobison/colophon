import { composeClassName } from "@nickrobison/colophon";
import {
  Slider,
  SliderFill,
  SliderThumb,
  SliderTrack,
  type SliderThumbRenderProps,
} from "react-aria-components";

import { useCphPdfZoom } from "../../pdf/viewerPrefsContext";
import { setZoomFromSliderValue, thumbPercent } from "./zoomSliderValue";

export interface CphPdfZoomSliderProps {
  /** Zoom floor as a factor (0.75 = 75%); default from context (0.75). */
  minZoom?: number;
  /** Zoom ceiling as a factor (1.5 = 150%); default from context (1.5). */
  maxZoom?: number;
  /**
   * Step as a factor (0.05 = 5%). Default `0.05`; the slider itself works in
   * whole percentage points, so sub-1% steps are rounded up to 1%.
   */
  step?: number;
  /** Accessible name for the slider. Default `"Zoom"`. */
  label?: string;
  className?: string;
}

const DEFAULT_STEP = 0.05;

function percentOf(zoom: number): number {
  return Math.round(zoom * 100);
}

/**
 * Discrete zoom slider over the viewer's zoom bounds, with the current level
 * revealed in a tooltip-like bubble on hover, drag, and keyboard focus. Uses
 * React Aria's `Slider`, so arrow keys step the level and the thumb exposes
 * the percentage as its accessible value text. Works controlled or
 * uncontrolled because it drives the shared prefs `setZoom`.
 */
export function CphPdfZoomSlider({
  minZoom,
  maxZoom,
  step = DEFAULT_STEP,
  label = "Zoom",
  className,
}: Readonly<CphPdfZoomSliderProps>) {
  const { zoom, setZoom, minZoom: contextMin, maxZoom: contextMax } = useCphPdfZoom();

  const minPercent = percentOf(minZoom ?? contextMin);
  const maxPercent = percentOf(maxZoom ?? contextMax);
  const stepPercent = Math.max(1, Math.round(step * 100));
  const currentPercent = Math.min(Math.max(percentOf(zoom), minPercent), maxPercent);

  const handleChange = (value: number | number[]) => {
    setZoomFromSliderValue(value, setZoom);
  };

  return (
    <Slider
      className={composeClassName("cph-pdf-zoom-slider", className)}
      aria-label={label}
      minValue={minPercent}
      maxValue={maxPercent}
      step={stepPercent}
      value={currentPercent}
      onChange={handleChange}
      formatOptions={{ style: "unit", unit: "percent", unitDisplay: "narrow" }}
    >
      <SliderTrack className="cph-pdf-zoom-slider__track">
        <SliderFill className="cph-pdf-zoom-slider__fill" />
        <SliderThumb className="cph-pdf-zoom-slider__thumb">
          {({ state }: SliderThumbRenderProps) => (
            <span className="cph-pdf-zoom-slider__bubble" aria-hidden="true">
              {thumbPercent(state.values, currentPercent)}%
            </span>
          )}
        </SliderThumb>
      </SliderTrack>
    </Slider>
  );
}
