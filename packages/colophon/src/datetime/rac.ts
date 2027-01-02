import { CalendarDate, CalendarDateTime, getLocalTimeZone } from "@internationalized/date";
import { DateTime } from "luxon";

import type { CphDateTime } from "./types";

export function toRacDate(value: CphDateTime): CalendarDate {
  return new CalendarDate(value.year, value.month, value.day);
}

export function toRacDateTime(value: CphDateTime): CalendarDateTime {
  return new CalendarDateTime(
    value.year,
    value.month,
    value.day,
    value.hour,
    value.minute,
    value.second,
    value.millisecond,
  );
}

export function fromRacDate(
  value: CalendarDate | CalendarDateTime | { readonly timeZone: string; toDate(): Date },
  timeZone?: string,
): CphDateTime {
  const targetZone = "timeZone" in value ? value.timeZone : (timeZone ?? getLocalTimeZone());
  const jsDate = "timeZone" in value ? value.toDate() : value.toDate(targetZone);
  const candidate = DateTime.fromJSDate(jsDate, { zone: targetZone });
  if (!candidate.isValid) {
    throw new RangeError(`Invalid date value for time zone: ${targetZone}`);
  }
  return candidate.startOf("day");
}

export function fromRacTime(value: CalendarDateTime, timeZone?: string): CphDateTime {
  const targetZone = timeZone ?? "local";
  const jsDate = value.toDate(targetZone);
  const candidate = DateTime.fromJSDate(jsDate, { zone: targetZone });
  if (!candidate.isValid) {
    throw new RangeError(`Invalid time value for time zone: ${targetZone}`);
  }
  return candidate;
}

export function timeOnReferenceDate(
  reference: CphDateTime,
  time: CphDateTime,
  timeZone?: string,
): CphDateTime {
  const zone = timeZone ?? reference.zoneName ?? "local";
  const candidate = DateTime.fromObject(
    {
      year: reference.year,
      month: reference.month,
      day: reference.day,
      hour: time.hour,
      minute: time.minute,
      second: time.second,
      millisecond: time.millisecond,
    },
    { zone },
  );
  if (!candidate.isValid) {
    throw new RangeError(`Invalid time value for time zone: ${zone}`);
  }
  return candidate;
}
