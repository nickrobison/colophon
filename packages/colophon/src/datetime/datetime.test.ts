import { CalendarDate } from "@internationalized/date";
import { describe, expect, it } from "vitest";

import {
  addCalendarDays,
  clockAngles,
  compareCalendarDates,
  compareDateTimes,
  compareTimeOfDay,
  createCphDateRange,
  dateRangeDayCount,
  dateTimeFromEpochMillis,
  dateTimeFromJSDate,
  dateTimeFromObject,
  durationFromMillis,
  durationFromObject,
  formatClockTime,
  fromRacDate,
  isDateInRange,
  isDateRangeOrdered,
  isValidDateTime,
  isValidDuration,
  millisecondsUntilNextClockTick,
  millisecondsUntilNextDay,
  nowInZone,
  parseIsoDate,
  parseIsoDateTime,
  parseIsoDuration,
  startOfToday,
  toHalfOpenInterval,
  toIsoDate,
  toIsoDateTime,
  toIsoDuration,
  toRacDate,
  toTimeZone,
} from "./index";

describe("datetime core", () => {
  it("parses and serializes ISO dates", () => {
    const result = parseIsoDate("2026-05-10");
    expect(result.ok).toBe(true);
    expect(result.ok).toBe(true);
    const dateResult = result as {
      ok: true;
      value: { year: number; month: number; day: number; hour: number };
    };
    expect(dateResult.value.year).toBe(2026);
    expect(dateResult.value.month).toBe(5);
    expect(dateResult.value.day).toBe(10);
    expect(dateResult.value.hour).toBe(0);
    expect(toIsoDate(dateResult.value as never)).toBe("2026-05-10");
  });

  it("rejects invalid ISO dates and zones", () => {
    expect(parseIsoDate("2026-02-30").ok).toBe(false);
    expect(parseIsoDate("2026-05-10", { timeZone: "Nope/Zone" }).ok).toBe(false);
  });

  it("parses date-times and durations", () => {
    const dateTime = parseIsoDateTime("2026-05-10T14:30:45+02:00", { keepOffset: true });
    expect(dateTime.ok).toBe(true);
    const dateTimeValue = (dateTime as { ok: true; value: { toISO: () => string } }).value;
    expect(toIsoDateTime(dateTimeValue as never)).toContain("2026-05-10T14:30:45");
    const duration = parseIsoDuration("PT1H30M");
    expect(duration.ok).toBe(true);
    const durationValue = (duration as { ok: true; value: { toMillis: () => number } }).value;
    expect(durationValue.toMillis()).toBe(5400000);
    expect(toIsoDuration(durationValue as never)).toBe("PT1H30M");
  });

  it("constructs validated values and rejects invalid ones", () => {
    expect(() => dateTimeFromObject({ year: 2026, month: 2, day: 30 })).toThrow(
      /unit out of range/,
    );
    expect(() => durationFromMillis(Number.NaN)).toThrow(/finite/);
    expect(() => durationFromObject({ months: -1 })).not.toThrow();
    expect(durationFromObject({ months: 1 }).isValid).toBe(true);
  });

  it("converts JS dates and epoch millis", () => {
    const fromJs = dateTimeFromJSDate(new Date("2026-05-10T12:00:00Z"), "UTC");
    expect(fromJs.ok).toBe(true);
    const fromMillis = dateTimeFromEpochMillis(0, "UTC");
    expect(fromMillis.ok).toBe(true);
    expect((fromMillis as { ok: true; value: { toMillis: () => number } }).value.toMillis()).toBe(
      0,
    );
  });

  it("validates and narrows Luxon values", () => {
    const valid = nowInZone("UTC");
    expect(isValidDateTime(valid)).toBe(true);
    expect(isValidDuration(durationFromMillis(1000))).toBe(true);
  });

  it("adds calendar days across DST boundaries", () => {
    const value = dateTimeFromObject(
      { year: 2026, month: 3, day: 7, hour: 10 },
      { timeZone: "America/New_York" },
    );
    const next = addCalendarDays(value, 1);
    expect(next.day).toBe(8);
    expect(next.hour).toBe(10);
  });

  it("compares dates, times and calendar days", () => {
    const a = dateTimeFromObject({ year: 2026, month: 5, day: 10, hour: 9 });
    const b = dateTimeFromObject({ year: 2026, month: 5, day: 11, hour: 8 });
    expect(compareCalendarDates(a, b)).toBe(-1);
    expect(compareDateTimes(a, b)).toBe(-1);
    expect(compareTimeOfDay(a, b)).toBe(1);
  });

  it("calculates clock tick and midnight delays", () => {
    expect(millisecondsUntilNextClockTick(1_234_567, true)).toBe(433);
    expect(millisecondsUntilNextClockTick(1_235_000, true)).toBe(1000);
    expect(millisecondsUntilNextClockTick(1_234_567, false)).toBe(25_433);
    const now = dateTimeFromObject(
      { year: 2026, month: 3, day: 7, hour: 23, minute: 30 },
      { timeZone: "America/New_York" },
    );
    const delay = millisecondsUntilNextDay(now);
    expect(delay).toBeGreaterThan(0);
    expect(delay).toBeLessThan(3_600_000);
  });

  it("calculates clock angles and formatted readouts", () => {
    const value = dateTimeFromObject({
      year: 2026,
      month: 5,
      day: 10,
      hour: 3,
      minute: 30,
      second: 45,
    });
    expect(clockAngles(value)).toEqual({ hourAngle: 105, minuteAngle: 180, secondAngle: 270 });
    expect(formatClockTime(value, { locale: "en-US", hourCycle: 12, showSeconds: true })).toEqual({
      timeText: "3:30:45",
      period: "AM",
    });
  });

  it("converts time zones", () => {
    const value = dateTimeFromObject(
      { year: 2026, month: 5, day: 10, hour: 10 },
      { timeZone: "UTC" },
    );
    const zoned = toTimeZone(value, "America/New_York");
    expect(zoned.hour).toBe(6);
  });

  it("converts to and from RAC dates", () => {
    const value = dateTimeFromObject(
      { year: 2026, month: 5, day: 10, hour: 14 },
      { timeZone: "UTC" },
    );
    const racDate = toRacDate(value);
    const roundTrip = fromRacDate(racDate, "UTC");
    expect(roundTrip.year).toBe(2026);
    expect(roundTrip.month).toBe(5);
    expect(roundTrip.day).toBe(10);
  });

  it("converts non-Gregorian RAC dates to Gregorian Luxon dates", () => {
    const racDate = new CalendarDate("persian", 1405, 2, 20);
    const converted = fromRacDate(racDate, "UTC");
    expect(converted.isValid).toBe(true);
  });

  it("creates and inspects date ranges", () => {
    const start = dateTimeFromObject({ year: 2026, month: 5, day: 10 });
    const end = dateTimeFromObject({ year: 2026, month: 5, day: 12 });
    const inverted = dateTimeFromObject({ year: 2026, month: 5, day: 9 });

    const valid = createCphDateRange(start, end);
    expect(valid.ok).toBe(true);
    const validValue = (valid as { ok: true; value: { start: unknown; end: unknown } }).value;
    expect(isDateRangeOrdered(validValue as never)).toBe(true);
    expect(isDateInRange(start, validValue as never)).toBe(true);
    expect(dateRangeDayCount(validValue as never)).toBe(3);
    const interval = toHalfOpenInterval(validValue as never);
    expect(interval.ok).toBe(true);
    expect((interval as { ok: true; value: { isValid: boolean } }).value.isValid).toBe(true);

    const invalid = createCphDateRange(end, inverted);
    expect(invalid.ok).toBe(false);
    expect((invalid as { ok: false; error: string }).error).toBe("inverted-range");
  });

  it("starts today at midnight", () => {
    const today = startOfToday("UTC");
    expect(today.hour).toBe(0);
    expect(today.minute).toBe(0);
    expect(today.second).toBe(0);
  });
});
