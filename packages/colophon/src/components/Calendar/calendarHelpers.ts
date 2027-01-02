import type { CalendarDate } from "@internationalized/date";

import { fromRacDate, toRacDate } from "../../datetime/rac";
import type { CphDateRange, CphDateTime } from "../../datetime/types";

export function toOptionalRacValue(
  value: CphDateTime | null | undefined,
): CalendarDate | null | undefined {
  if (value === undefined) return undefined;
  return value === null ? null : toRacDate(value);
}

export function toOptionalRacRangeValue(
  value: CphDateRange | null | undefined,
): { start: CalendarDate; end: CalendarDate } | null | undefined {
  if (value === undefined) return undefined;
  return value === null ? null : { start: toRacDate(value.start), end: toRacDate(value.end) };
}

export function createCalendarUnavailable(
  isDateUnavailable: ((date: CphDateTime) => boolean) | undefined,
): ((date: CalendarDate) => boolean) | undefined {
  if (isDateUnavailable === undefined) return undefined;
  return (date: CalendarDate) => {
    try {
      return isDateUnavailable(fromRacDate(date));
    } catch {
      return false;
    }
  };
}

export function createRangeUnavailable(
  isDateUnavailable: ((date: CphDateTime, anchorDate: CphDateTime | null) => boolean) | undefined,
): ((date: CalendarDate, anchorDate: CalendarDate | null) => boolean) | undefined {
  if (isDateUnavailable === undefined) return undefined;
  return (date: CalendarDate, anchorDate: CalendarDate | null) => {
    try {
      return isDateUnavailable(
        fromRacDate(date),
        anchorDate === null ? null : fromRacDate(anchorDate),
      );
    } catch {
      return false;
    }
  };
}
