import type { CalendarDate } from "@internationalized/date";

import { fromRacDate, toRacDate } from "../../datetime/rac";
import type { CalendarProps, RangeCalendarProps } from "react-aria-components";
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

import { composeClassName } from "../../utils/composeClassName";

export function buildCalendarProps(options: {
  readonly id?: string;
  readonly ariaLabel?: string;
  readonly ariaLabelledBy?: string;
  readonly ariaDescribedBy?: string;
  readonly racValue?: CalendarDate | null;
  readonly racDefaultValue?: CalendarDate | null;
  readonly onChange?: (value: CphDateTime) => void;
  readonly fromRacDate: (value: CalendarDate) => CphDateTime;
  readonly racFocusedValue?: CalendarDate | null;
  readonly racDefaultFocusedValue?: CalendarDate | null;
  readonly onFocusChange?: (value: CphDateTime) => void;
  readonly racMinValue?: CalendarDate;
  readonly racMaxValue?: CalendarDate;
  readonly isDateUnavailable?: (date: CalendarDate) => boolean;
  readonly isDisabled?: boolean;
  readonly isReadOnly?: boolean;
  readonly isInvalid?: boolean;
  readonly firstDayOfWeek?: "sun" | "mon" | "tue" | "wed" | "thu" | "fri" | "sat";
  readonly weeksInMonth: number;
  readonly className?: string;
}): CalendarProps<CalendarDate, "single"> {
  return {
    id: options.id,
    "aria-label":
      options.ariaLabel !== undefined || options.ariaLabelledBy === undefined
        ? (options.ariaLabel ?? "Calendar")
        : undefined,
    "aria-labelledby": options.ariaLabelledBy,
    "aria-describedby": options.ariaDescribedBy,
    value: options.racValue,
    defaultValue: options.racDefaultValue,
    onChange:
      options.onChange === undefined
        ? undefined
        : (next) => options.onChange?.(options.fromRacDate(next)),
    focusedValue: options.racFocusedValue,
    defaultFocusedValue: options.racDefaultFocusedValue,
    onFocusChange:
      options.onFocusChange === undefined
        ? undefined
        : (next) => options.onFocusChange?.(options.fromRacDate(next)),
    minValue: options.racMinValue,
    maxValue: options.racMaxValue,
    isDateUnavailable: options.isDateUnavailable,
    isDisabled: options.isDisabled,
    isReadOnly: options.isReadOnly,
    isInvalid: options.isInvalid,
    firstDayOfWeek: options.firstDayOfWeek,
    weeksInMonth: options.weeksInMonth,
    className: composeClassName("cph-calendar", options.className),
  } as CalendarProps<CalendarDate, "single">;
}

export function buildRangeCalendarProps(options: {
  readonly id?: string;
  readonly ariaLabel?: string;
  readonly ariaLabelledBy?: string;
  readonly ariaDescribedBy?: string;
  readonly racValue?: { start: CalendarDate; end: CalendarDate } | null;
  readonly racDefaultValue?: { start: CalendarDate; end: CalendarDate } | null;
  readonly onChange?: (value: { start: CphDateTime; end: CphDateTime }) => void;
  readonly fromRacDate: (value: CalendarDate) => CphDateTime;
  readonly racFocusedValue?: CalendarDate | null;
  readonly racDefaultFocusedValue?: CalendarDate | null;
  readonly onFocusChange?: (value: CphDateTime) => void;
  readonly racMinValue?: CalendarDate;
  readonly racMaxValue?: CalendarDate;
  readonly isDateUnavailable?: (date: CalendarDate, anchorDate: CalendarDate | null) => boolean;
  readonly allowsNonContiguousRanges?: boolean;
  readonly commitBehavior?: "clear" | "reset" | "select";
  readonly isDisabled?: boolean;
  readonly isReadOnly?: boolean;
  readonly isInvalid?: boolean;
  readonly firstDayOfWeek?: "sun" | "mon" | "tue" | "wed" | "thu" | "fri" | "sat";
  readonly weeksInMonth: number;
  readonly className?: string;
}): RangeCalendarProps<CalendarDate> {
  return {
    id: options.id,
    "aria-label":
      options.ariaLabel !== undefined || options.ariaLabelledBy === undefined
        ? (options.ariaLabel ?? "Calendar range")
        : undefined,
    "aria-labelledby": options.ariaLabelledBy,
    "aria-describedby": options.ariaDescribedBy,
    value: options.racValue,
    defaultValue: options.racDefaultValue,
    onChange:
      options.onChange === undefined
        ? undefined
        : (next) =>
            options.onChange?.({
              start: options.fromRacDate(next.start),
              end: options.fromRacDate(next.end),
            }),
    focusedValue: options.racFocusedValue,
    defaultFocusedValue: options.racDefaultFocusedValue,
    onFocusChange:
      options.onFocusChange === undefined
        ? undefined
        : (next) => options.onFocusChange?.(options.fromRacDate(next)),
    minValue: options.racMinValue,
    maxValue: options.racMaxValue,
    isDateUnavailable: options.isDateUnavailable,
    allowsNonContiguousRanges: options.allowsNonContiguousRanges,
    commitBehavior: options.commitBehavior,
    isDisabled: options.isDisabled,
    isReadOnly: options.isReadOnly,
    isInvalid: options.isInvalid,
    firstDayOfWeek: options.firstDayOfWeek,
    weeksInMonth: options.weeksInMonth,
    className: composeClassName("cph-calendar cph-range-calendar", options.className),
  } as RangeCalendarProps<CalendarDate>;
}
