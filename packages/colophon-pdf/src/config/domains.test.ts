import { generateBuildConfig } from "@nickrobison/colophon-config";
import { describe, expect, it } from "vitest";

import { MAX_SUPPORTED_ZOOM, MIN_SUPPORTED_ZOOM } from "../pdf/zoom";
import { pdfDomain } from "./domains";

const schema = pdfDomain.schema;

describe("pdfDomain schema", () => {
  it("applies schema defaults", () => {
    const parsed = schema.parse({});
    expect(parsed).toEqual({
      minZoom: 0.75,
      maxZoom: 1.5,
      defaultZoom: 1,
      density: "comfortable",
      theme: "light",
    });
  });

  it("accepts valid zoom ordering", () => {
    const result = schema.safeParse({ minZoom: 0.5, maxZoom: 1.2, defaultZoom: 1 });
    expect(result.success).toBe(true);
  });

  it("accepts the supported zoom bounds", () => {
    expect(
      schema.safeParse({
        minZoom: MIN_SUPPORTED_ZOOM,
        maxZoom: MIN_SUPPORTED_ZOOM,
        defaultZoom: MIN_SUPPORTED_ZOOM,
      }).success,
    ).toBe(true);
    expect(
      schema.safeParse({
        minZoom: MAX_SUPPORTED_ZOOM,
        maxZoom: MAX_SUPPORTED_ZOOM,
        defaultZoom: MAX_SUPPORTED_ZOOM,
      }).success,
    ).toBe(true);
  });

  it.each([
    ["minZoom", { minZoom: 0.04 }],
    ["minZoom", { minZoom: 65, maxZoom: 64, defaultZoom: 64 }],
    ["maxZoom", { maxZoom: 65 }],
    ["maxZoom", { maxZoom: 0.04 }],
    ["defaultZoom", { defaultZoom: 65 }],
    ["defaultZoom", { defaultZoom: 0.04 }],
  ])("rejects %s outside the supported zoom range", (field, input) => {
    const result = schema.safeParse(input);
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.error.issues.some((issue) => issue.path[0] === field)).toBe(true);
  });

  it("rejects minZoom greater than maxZoom", () => {
    const result = schema.safeParse({ minZoom: 2, maxZoom: 1, defaultZoom: 1.5 });
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.error.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          message: "minZoom must be less than or equal to maxZoom",
          path: ["minZoom"],
        }),
      ]),
    );
  });

  it("rejects defaultZoom below minZoom", () => {
    const result = schema.safeParse({ minZoom: 0.5, maxZoom: 1.5, defaultZoom: 0.4 });
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.error.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          message: "defaultZoom must satisfy minZoom <= defaultZoom <= maxZoom",
          path: ["defaultZoom"],
        }),
      ]),
    );
  });

  it("rejects defaultZoom above maxZoom", () => {
    const result = schema.safeParse({ minZoom: 0.5, maxZoom: 1.5, defaultZoom: 2 });
    expect(result.success).toBe(false);
  });
});

describe("pdfDomain build validation", () => {
  it("rejects build-locked zoom bounds that violate the domain refinements", () => {
    expect(() =>
      generateBuildConfig({ pdf: { minZoom: 4, maxZoom: 0.5 } }, { pdf: pdfDomain }),
    ).toThrow(/pdf: minZoom/);
  });
});
