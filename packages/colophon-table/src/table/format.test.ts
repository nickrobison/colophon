import { describe, expect, it } from "vitest";

import { formatItemRange, formatNumber, getItemRange } from "./format";

describe("formatNumber", () => {
  it("groups thousands", () => {
    expect(formatNumber(1280)).toBe("1,280");
  });
});

describe("getItemRange", () => {
  it("returns null for an empty set", () => {
    expect(getItemRange(1, 12, 0)).toBeNull();
    expect(getItemRange(1, 12, -5)).toBeNull();
  });

  it("returns the inclusive first page range", () => {
    expect(getItemRange(1, 12, 128)).toEqual({ start: 1, end: 12, total: 128 });
  });

  it("clamps a partial last page", () => {
    expect(getItemRange(3, 12, 25)).toEqual({ start: 25, end: 25, total: 25 });
  });

  it("treats pages before the first as page one", () => {
    expect(getItemRange(0, 8, 4)).toEqual({ start: 1, end: 4, total: 4 });
  });
});

describe("formatItemRange", () => {
  it("formats multi-item and single-item ranges", () => {
    expect(formatItemRange(2, 12, 128)).toBe("13–24 of 128");
    expect(formatItemRange(3, 12, 25)).toBe("25 of 25");
    expect(formatItemRange(2, 8, 4)).toBe("4 of 4");
    expect(formatItemRange(1, 12, 0)).toBe("0 of 0");
  });
});
