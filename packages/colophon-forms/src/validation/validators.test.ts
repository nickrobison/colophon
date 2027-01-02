import { dateTimeFromObject } from "@nickrobison/colophon";
import { describe, expect, it } from "vitest";

import {
  dateRange,
  email,
  maxLength,
  minLength,
  pastYear,
  range,
  required,
  toValidator,
} from "../index";

describe("public validation API", () => {
  it("adapts every root-exported helper to a TanStack validator context", () => {
    expect(toValidator(required())({ value: "" })).toBe("This field is required.");
    expect(toValidator(email())({ value: "invalid" })).toBe("Enter a valid email address.");
    expect(toValidator(range(1, 5))({ value: 0 })).toBe("Enter a value between 1 and 5.");
    expect(toValidator(minLength(3))({ value: "ab" })).toBe("Enter at least 3 characters.");
    expect(toValidator(maxLength(3))({ value: "abcd" })).toBe("Enter at most 3 characters.");
    expect(
      toValidator(dateRange(dateTimeFromObject({ year: 2025, month: 1, day: 2 })))({
        value: dateTimeFromObject({ year: 2025, month: 1, day: 1 }),
      }),
    ).toBe("Choose an end date that falls on or after the start date.");
    expect(toValidator(pastYear())({ value: "1399" })).toBe("Enter a year between 1400 and 2025.");

    expect(toValidator(required())({ value: "present" })).toBeUndefined();
    expect(toValidator(email())({ value: "name@example.org" })).toBeUndefined();
    expect(toValidator(range(1, 5))({ value: 3 })).toBeUndefined();
    expect(toValidator(minLength(3))({ value: "abc" })).toBeUndefined();
    expect(toValidator(maxLength(3))({ value: "abc" })).toBeUndefined();
    expect(
      toValidator(dateRange(dateTimeFromObject({ year: 2025, month: 1, day: 2 })))({
        value: dateTimeFromObject({ year: 2025, month: 1, day: 2 }),
      }),
    ).toBeUndefined();
    expect(toValidator(pastYear())({ value: "2025" })).toBeUndefined();
  });
});

describe("required", () => {
  const isRequired = required();

  it("rejects empty string", () => {
    expect(isRequired("")).toBe("This field is required.");
  });

  it("rejects whitespace-only string", () => {
    expect(isRequired("   ")).toBe("This field is required.");
  });

  it("rejects undefined", () => {
    expect(isRequired(undefined)).toBe("This field is required.");
  });

  it("rejects null", () => {
    expect(isRequired(null)).toBe("This field is required.");
  });

  it("accepts a non-empty value", () => {
    expect(isRequired("x")).toBeUndefined();
  });

  it("accepts a custom message", () => {
    expect(required("Name needed.")("")).toBe("Name needed.");
  });
});

describe("email", () => {
  const isEmail = email();

  it("accepts name@institution.org", () => {
    expect(isEmail("name@institution.org")).toBeUndefined();
  });

  it("accepts a.b@c.co.uk", () => {
    expect(isEmail("a.b@c.co.uk")).toBeUndefined();
  });

  it("rejects plain (no @)", () => {
    expect(isEmail("plain")).toBe("Enter a valid email address.");
  });

  it("rejects no-at.com (no @)", () => {
    expect(isEmail("no-at.com")).toBe("Enter a valid email address.");
  });

  it("rejects no@domain (no dot in domain)", () => {
    expect(isEmail("no@domain")).toBe("Enter a valid email address.");
  });

  it("rejects has space@x.com (whitespace)", () => {
    expect(isEmail("has space@x.com")).toBe("Enter a valid email address.");
  });

  it("rejects @x.com (@ at start)", () => {
    expect(isEmail("@x.com")).toBe("Enter a valid email address.");
  });

  it("rejects a doubled @ (name@@institution.org)", () => {
    expect(isEmail("name@@institution.org")).toBe("Enter a valid email address.");
  });

  it("rejects a second @ in the domain (name@x@y.org)", () => {
    expect(isEmail("name@x@y.org")).toBe("Enter a valid email address.");
  });
});

describe("range", () => {
  const inRange = range(1400, 2025);

  it("accepts the lower bound (inclusive)", () => {
    expect(inRange(1400)).toBeUndefined();
  });

  it("accepts the upper bound (inclusive)", () => {
    expect(inRange(2025)).toBeUndefined();
  });

  it("rejects a value below the lower bound", () => {
    expect(inRange(1399)).toBe("Enter a value between 1400 and 2025.");
  });

  it("rejects a value above the upper bound", () => {
    expect(inRange(2026)).toBe("Enter a value between 1400 and 2025.");
  });

  it("rejects NaN", () => {
    expect(inRange(NaN)).toBe("Enter a value between 1400 and 2025.");
  });

  it("rejects Infinity", () => {
    expect(inRange(Infinity)).toBe("Enter a value between 1400 and 2025.");
  });

  it("accepts a custom message", () => {
    expect(range(1, 10, "Out of bounds.")(0)).toBe("Out of bounds.");
  });
});

describe("minLength", () => {
  const atLeast10 = minLength(10);

  it("rejects a 9-character string", () => {
    expect(atLeast10("123456789")).toBe("Enter at least 10 characters.");
  });

  it("accepts a 10-character string", () => {
    expect(atLeast10("1234567890")).toBeUndefined();
  });

  it("accepts an empty string", () => {
    expect(atLeast10("")).toBeUndefined();
  });
});

describe("maxLength", () => {
  const atMost5 = maxLength(5);

  it("rejects a 6-character string", () => {
    expect(atMost5("123456")).toBe("Enter at most 5 characters.");
  });

  it("accepts a 5-character string", () => {
    expect(atMost5("12345")).toBeUndefined();
  });
});

describe("dateRange", () => {
  const endsAfter = dateRange(dateTimeFromObject({ year: 2025, month: 6, day: 12 }));

  it("returns undefined when end equals start", () => {
    expect(endsAfter(dateTimeFromObject({ year: 2025, month: 6, day: 12 }))).toBeUndefined();
  });

  it("returns undefined when end is after start", () => {
    expect(endsAfter(dateTimeFromObject({ year: 2025, month: 6, day: 13 }))).toBeUndefined();
  });

  it("returns the message when end is before start", () => {
    expect(endsAfter(dateTimeFromObject({ year: 2025, month: 6, day: 10 }))).toBe(
      "Choose an end date that falls on or after the start date.",
    );
  });

  it("returns undefined when end is undefined", () => {
    expect(endsAfter(undefined)).toBeUndefined();
  });

  it("returns undefined when end is empty", () => {
    expect(endsAfter(undefined)).toBeUndefined();
  });

  it("returns undefined when end is null", () => {
    expect(endsAfter(null)).toBeUndefined();
  });

  it("returns undefined when start is missing and end is filled", () => {
    expect(dateRange(null)(dateTimeFromObject({ year: 2025, month: 6, day: 12 }))).toBeUndefined();
  });
});

describe("pastYear", () => {
  const isPastYear = pastYear();

  it("accepts 2025", () => {
    expect(isPastYear("2025")).toBeUndefined();
  });

  it("accepts 1400", () => {
    expect(isPastYear("1400")).toBeUndefined();
  });

  it("rejects 2026", () => {
    expect(isPastYear("2026")).toBe("Enter a year between 1400 and 2025.");
  });

  it("rejects a 2-digit year", () => {
    expect(isPastYear("20")).toBe("Enter a year between 1400 and 2025.");
  });
});
