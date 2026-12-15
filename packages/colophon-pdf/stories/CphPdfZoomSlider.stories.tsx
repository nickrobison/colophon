import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";

import fixtureUrl from "../fixtures/basic.pdf?url";
import { CphPdfStage, CphPdfViewer, CphPdfZoom, CphPdfZoomSlider } from "../src";

/** Slider + buttons over a real viewer, sharing one zoom through the prefs
 * context. No `play` — the planned e2e specs target stories without one. */
function ZoomStudio(props: Readonly<{ minZoom?: number; maxZoom?: number }>) {
  return (
    <CphPdfViewer source={fixtureUrl}>
      <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: "1rem",
            padding: "0.5rem 1rem",
          }}
        >
          <CphPdfZoom
            {...(props.minZoom === undefined ? {} : { minZoom: props.minZoom })}
            {...(props.maxZoom === undefined ? {} : { maxZoom: props.maxZoom })}
          />
          <CphPdfZoomSlider
            {...(props.minZoom === undefined ? {} : { minZoom: props.minZoom })}
            {...(props.maxZoom === undefined ? {} : { maxZoom: props.maxZoom })}
          />
        </div>
        <CphPdfStage layoutMode="single" style={{ flex: 1, minHeight: 0 }} />
      </div>
    </CphPdfViewer>
  );
}

/** The slider is a controlled viewer's input: the app owns `zoom` and the
 * viewer reports every change (drag, pinch, wheel) back through
 * `onZoomChange`. */
function ControlledZoomStudio() {
  const [zoom, setZoom] = useState(1);
  return (
    <CphPdfViewer source={fixtureUrl} zoom={zoom} onZoomChange={setZoom}>
      <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: "1rem",
            padding: "0.5rem 1rem",
          }}
        >
          <CphPdfZoom />
          <CphPdfZoomSlider />
          <output style={{ fontVariantNumeric: "tabular-nums" }}>{Math.round(zoom * 100)}%</output>
        </div>
        <CphPdfStage layoutMode="single" style={{ flex: 1, minHeight: 0 }} />
      </div>
    </CphPdfViewer>
  );
}

const meta: Meta<typeof ZoomStudio> = {
  title: "Colophon PDF/CphPdfZoomSlider",
  component: CphPdfZoomSlider,
  parameters: { layout: "fullscreen" },
};

export default meta;
type S = StoryObj<typeof ZoomStudio>;

/** Slider alongside the ± buttons, both bound to the viewer's default 75–150%
 * bounds in 5% steps. */
export const Default: S = {
  render: () => <ZoomStudio />,
};

/** Bounds narrowed to 100–125%; the slider's ends and the buttons' disabled
 * states agree. */
export const Bounded: S = {
  render: () => <ZoomStudio minZoom={1} maxZoom={1.25} />,
};

/** App-owned zoom: dragging the slider updates the `zoom` prop, and pinch or
 * wheel gestures inside the stage stream back through `onZoomChange`. */
export const Controlled: S = {
  render: () => <ControlledZoomStudio />,
};
