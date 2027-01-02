import {
  fromRacDate,
  fromRacTime,
  toRacDate,
  toRacDateTime,
  type CphDateTime,
} from "@nickrobison/colophon";
import type { DateValue, TimeValue } from "react-aria-components";

export function dateToRac(value: CphDateTime): DateValue {
  return toRacDate(value);
}

export function dateFromRac(value: DateValue, timeZone?: string): CphDateTime {
  return fromRacDate(value, timeZone);
}

export function dateTimeToRac(value: CphDateTime): ReturnType<typeof toRacDateTime> {
  return toRacDateTime(value);
}

export function dateTimeFromRac(value: TimeValue, timeZone?: string): CphDateTime {
  if ("year" in value && "month" in value && "day" in value) {
    return fromRacTime(value as Parameters<typeof fromRacTime>[0], timeZone);
  }
  throw new RangeError("TimeField value must include a calendar date.");
}
