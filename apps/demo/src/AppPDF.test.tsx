import type { ComponentProps } from "react";
import { expect } from "vitest";

import type { AppPDF } from "./AppPDF";

type AppPDFProps = ComponentProps<typeof AppPDF>;

describe("AppPDF consumer props", () => {
  it("removes locked props from the consumer API", () => {
    // Locked props are absent from AppPDF's consumer-facing props: these
    // object literals only type-check if `minZoom`/`maxZoom`/`defaultZoom`
    // are still accepted props.
    // @ts-expect-error minZoom is locked
    const minZoomCheck: AppPDFProps = { source: "x", minZoom: 1 };
    expect(minZoomCheck).toBeDefined();
    // @ts-expect-error maxZoom is locked
    const maxZoomCheck: AppPDFProps = { source: "x", maxZoom: 1 };
    expect(maxZoomCheck).toBeDefined();
    // @ts-expect-error defaultZoom is locked
    const defaultZoomCheck: AppPDFProps = { source: "x", defaultZoom: 1 };
    expect(defaultZoomCheck).toBeDefined();
  });
});
