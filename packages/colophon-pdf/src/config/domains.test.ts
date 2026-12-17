import { describe, expect, it } from "vitest";

import { pdfDomain } from "./domains";

describe("pdfDomain schema", () => {
  it("applies schema defaults", () => {
    const parsed = pdfDomain.schema.parse({});
    expect(parsed).toEqual({
      minZoom: 0.75,
      maxZoom: 1.5,
      defaultZoom: 1,
      density: "comfortable",
      theme: "light",
    });
  });

  it("rejects defaultZoom outside [minZoom, maxZoom]", () => {
    const result = pdfDomain.schema.safeParse({ minZoom: 2, defaultZoom: 1 });
    expect(result.success).toBe(false);
  });

  it("accepts valid zoom ordering", () => {
    const result = pdfDomain.schema.safeParse({ minZoom: 0.5, maxZoom: 1.2, defaultZoom: 1 });
    expect(result.success).toBe(true);
  });
});
