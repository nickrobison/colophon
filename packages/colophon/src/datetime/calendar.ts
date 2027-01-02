import { DateTime, Interval } from "luxon";

import type { CphDateRange, CphDateTime, CphInterval, CphParseResult } from "./types";

export function addCalendarDays(value: CphDateTime, days: number): CphDateTime {
  if (!Number.isInteger(days)) {
    throw new RangeError("Calendar day count must be an integer.");
  }
  const next = value.plus({ days });
  if (!next.isValid) {
    throw new RangeError(`Invalid calendar date: ${next.invalidReason}`);
  }
  return next;
}

export function compareCalendarDates(a: CphDateTime, b: CphDateTime): number {
  if (a.year !== b.year) return a.year < b.year ? -1 : 1;
  if (a.month !== b.month) return a.month < b.month ? -1 : 1;
  if (a.day !== b.day) return a.day < b.day ? -1 : 1;
  return 0;
}

export function compareDateTimes(a: CphDateTime, b: CphDateTime): number {
  return Math.sign(a.toMillis() - b.toMillis());
}

export function compareTimeOfDay(a: CphDateTime, b: CphDateTime): number {
  if (a.hour !== b.hour) return a.hour < b.hour ? -1 : 1;
  if (a.minute !== b.minute) return a.minute < b.minute ? -1 : 1;
  if (a.second !== b.second) return a.second < b.second ? -1 : 1;
  if (a.millisecond !== b.millisecond) {
    return a.millisecond < b.millisecond ? -1 : 1;
  }
  return 0;
}

export function millisecondsUntilNextClockTick(nowMs: number, showSeconds: boolean): number {
  const step = showSeconds ? 1000 : 60_000;
  const remainder = ((nowMs % step) + step) % step;
  return remainder === 0 ? step : step - remainder;
}

export function millisecondsUntilNextDay(now: CphDateTime): number {
  const next = now.startOf("day").plus({ days: 1 });
  const delay = next.diff(now, "milliseconds").as("milliseconds") + 25;
  return Math.max(50, delay);
}

export function clockAngles(value: CphDateTime): {
  readonly hourAngle: number;
  readonly minuteAngle: number;
  readonly secondAngle: number;
} {
  return {
    hourAngle: (value.hour % 12) * 30 + value.minute / 2,
    minuteAngle: value.minute * 6,
    secondAngle: value.second * 6,
  };
}

export function formatClockTime(
  value: CphDateTime,
  options: {
    readonly locale: string;
    readonly hourCycle: 12 | 24;
    readonly showSeconds: boolean;
  },
): { readonly timeText: string; readonly period?: string } {
  const parts = value.reconfigure({ locale: options.locale }).toLocaleParts({
    hour: options.hourCycle === 12 ? "numeric" : "2-digit",
    minute: "2-digit",
    ...(options.showSeconds ? { second: "2-digit" } : {}),
    hourCycle: options.hourCycle === 12 ? "h12" : "h23",
  });

  let timeText = "";
  let period: string | undefined;
  for (const part of parts) {
    if (part.type === "dayPeriod") {
      period = part.value;
    } else {
      timeText += part.value;
    }
  }
  timeText = timeText.trimEnd();

  return period === undefined ? { timeText } : { timeText, period };
}

export function formatFullDate(value: CphDateTime, locale: string): string {
  return value.reconfigure({ locale }).toLocaleString({ dateStyle: "full" });
}

export function toTimeZone(value: CphDateTime, timeZone?: string): CphDateTime {
  if (timeZone === undefined) {
    return value;
  }
  const next = value.setZone(timeZone);
  if (!next.isValid) {
    throw new RangeError(`Unsupported time zone: ${timeZone}`);
  }
  return next;
}

export function startOfDateTimeDay(value: CphDateTime): CphDateTime {
  return value.startOf("day");
}

export function createCphDateRange(
  start: CphDateTime,
  end: CphDateTime,
  options?: { readonly timeZone?: string },
): CphParseResult<CphDateRange> {
  const timeZone = options?.timeZone ?? start.zoneName ?? "local";
  const normalizedStart = DateTime.fromObject(
    { year: start.year, month: start.month, day: start.day },
    { zone: timeZone },
  );
  const normalizedEnd = DateTime.fromObject(
    { year: end.year, month: end.month, day: end.day },
    { zone: timeZone },
  );
  if (!normalizedStart.isValid || !normalizedEnd.isValid) {
    return { ok: false, error: "invalid-date" };
  }
  const orderedStart = normalizedStart as CphDateTime;
  const orderedEnd = normalizedEnd as CphDateTime;
  if (compareCalendarDates(orderedEnd, orderedStart) < 0) {
    return { ok: false, error: "inverted-range" };
  }
  return {
    ok: true,
    value: { start: orderedStart, end: orderedEnd },
  };
}

export function isDateRangeOrdered(range: {
  readonly start: CphDateTime;
  readonly end: CphDateTime;
}): boolean {
  return compareCalendarDates(range.end, range.start) >= 0;
}

export function isDateInRange(
  date: CphDateTime,
  range: { readonly start: CphDateTime; readonly end: CphDateTime },
): boolean {
  return compareCalendarDates(date, range.start) >= 0 && compareCalendarDates(date, range.end) <= 0;
}

export function dateRangeDayCount(range: {
  readonly start: CphDateTime;
  readonly end: CphDateTime;
}): number | null {
  if (compareCalendarDates(range.end, range.start) < 0) {
    return null;
  }
  return (
    Math.round(range.end.startOf("day").diff(range.start.startOf("day"), "days").as("days")) + 1
  );
}

export function toHalfOpenInterval(range: {
  readonly start: CphDateTime;
  readonly end: CphDateTime;
}): CphParseResult<CphInterval> {
  if (compareCalendarDates(range.end, range.start) < 0) {
    return { ok: false, error: "inverted-range" };
  }
  const interval = Interval.fromDateTimes(range.start, addCalendarDays(range.end, 1));
  if (!interval.isValid) {
    return { ok: false, error: "invalid-date" };
  }
  return { ok: true, value: interval };
}
