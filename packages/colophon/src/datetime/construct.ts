import { DateTime, Duration } from "luxon";

import type { CphDateTime, CphDuration, CphParseResult } from "./types";

export function nowInZone(timeZone?: string): CphDateTime {
  if (timeZone === undefined) {
    return DateTime.now();
  }
  const next = DateTime.now().setZone(timeZone);
  if (!next.isValid) {
    throw new RangeError(`Unsupported time zone: ${timeZone}`);
  }
  return next;
}

export function startOfToday(timeZone?: string): CphDateTime {
  return nowInZone(timeZone).startOf("day");
}

export function dateTimeFromObject(
  units: Parameters<typeof DateTime.fromObject>[0],
  options?: { readonly timeZone?: string },
): CphDateTime {
  const timeZone = options?.timeZone ?? "local";
  const candidate = DateTime.fromObject(units, { zone: timeZone });
  if (!candidate.isValid) {
    throw new RangeError(`Invalid date/time value: ${candidate.invalidReason}`);
  }
  return candidate;
}

export function durationFromMillis(count: number): CphDuration {
  if (!Number.isFinite(count)) {
    throw new RangeError("Duration milliseconds must be finite.");
  }
  const candidate = Duration.fromMillis(count);
  if (!candidate.isValid) {
    throw new RangeError(`Invalid duration: ${candidate.invalidReason}`);
  }
  return candidate;
}

export function durationFromObject(units: Parameters<typeof Duration.fromObject>[0]): CphDuration {
  const candidate = Duration.fromObject(units);
  if (!candidate.isValid) {
    throw new RangeError(`Invalid duration: ${candidate.invalidReason}`);
  }
  return candidate;
}

export function isValidTimeZone(timeZone: string): boolean {
  return DateTime.now().setZone(timeZone).isValid;
}

export function parseIsoDate(
  input: string,
  options?: { readonly timeZone?: string },
): CphParseResult<CphDateTime> {
  const timeZone = options?.timeZone ?? "local";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input)) {
    return { ok: false, error: "invalid-date" };
  }
  if (options?.timeZone !== undefined && !isValidTimeZone(options.timeZone)) {
    return { ok: false, error: "invalid-zone" };
  }
  const candidate = DateTime.fromFormat(input, "yyyy-MM-dd", { zone: timeZone });
  if (!candidate.isValid || candidate.toISODate() !== input) {
    return { ok: false, error: "invalid-date" };
  }
  return { ok: true, value: candidate.startOf("day") };
}

export function parseIsoDateTime(
  input: string,
  options?: { readonly timeZone?: string; readonly keepOffset?: boolean },
): CphParseResult<CphDateTime> {
  if (options?.timeZone !== undefined && !isValidTimeZone(options.timeZone)) {
    return { ok: false, error: "invalid-zone" };
  }
  const candidate =
    options?.timeZone === undefined
      ? DateTime.fromISO(input, { setZone: options?.keepOffset })
      : DateTime.fromISO(input, {
          zone: options.timeZone,
          setZone: options?.keepOffset,
        });
  if (!candidate.isValid) {
    return { ok: false, error: "invalid-date" };
  }
  return { ok: true, value: candidate };
}

export function parseIsoDuration(input: string): CphParseResult<CphDuration> {
  const candidate = Duration.fromISO(input);
  if (!candidate.isValid) {
    return { ok: false, error: "invalid-duration" };
  }
  if (!Number.isFinite(candidate.toMillis())) {
    return { ok: false, error: "non-finite" };
  }
  return { ok: true, value: candidate };
}

export function dateTimeFromJSDate(value: Date, timeZone?: string): CphParseResult<CphDateTime> {
  if (!Number.isFinite(value.getTime())) {
    return { ok: false, error: "invalid-date" };
  }
  const zone = timeZone ?? "local";
  if (timeZone !== undefined && !isValidTimeZone(timeZone)) {
    return { ok: false, error: "invalid-zone" };
  }
  const candidate = DateTime.fromJSDate(value, { zone });
  if (!candidate.isValid) {
    return { ok: false, error: "invalid-date" };
  }
  return { ok: true, value: candidate };
}

export function dateTimeFromEpochMillis(
  value: number,
  timeZone?: string,
): CphParseResult<CphDateTime> {
  if (!Number.isFinite(value)) {
    return { ok: false, error: "invalid-date" };
  }
  const zone = timeZone ?? "local";
  if (timeZone !== undefined && !isValidTimeZone(timeZone)) {
    return { ok: false, error: "invalid-zone" };
  }
  const candidate = DateTime.fromMillis(value, { zone });
  if (!candidate.isValid) {
    return { ok: false, error: "invalid-date" };
  }
  return { ok: true, value: candidate };
}

export function isValidDateTime(value: unknown): value is CphDateTime {
  return DateTime.isDateTime(value) && value.isValid;
}

export function isValidDuration(value: unknown): value is CphDuration {
  return Duration.isDuration(value) && value.isValid;
}

export function toIsoDate(value: CphDateTime): string {
  return value.toISODate() as string;
}

export function toIsoDateTime(value: CphDateTime): string {
  return value.toISO() as string;
}

export function toIsoDuration(value: CphDuration): string {
  return value.toISO() as string;
}
