import type { CalendarDate } from "@internationalized/date";
import { TriangleAlert } from "lucide-react";
import {
  useMemo,
  type ComponentProps as ReactComponentProps,
  type ReactElement,
  type ReactNode,
} from "react";
import { RangeCalendar, Text, type DateValue } from "react-aria-components";

import { fromRacDate, toRacDate } from "../../datetime/rac";
import type { CphDateRange, CphDateTime } from "../../datetime/types";
import { composeClassName } from "../../utils/composeClassName";
import { CalendarHeaderBar, CalendarGridContent } from "./CalendarInternals";

export interface CphRangeCalendarProps {
  readonly value?: CphDateRange | null;
  readonly defaultValue?: CphDateRange | null;
  readonly onChange?: (value: CphDateRange) => void;
  readonly focusedValue?: CphDateTime | null;
  readonly defaultFocusedValue?: CphDateTime | null;
  readonly onFocusChange?: (value: CphDateTime) => void;
  readonly minValue?: CphDateTime;
  readonly maxValue?: CphDateTime;
  readonly isDateUnavailable?: (date: CphDateTime, anchorDate: CphDateTime | null) => boolean;
  readonly allowsNonContiguousRanges?: boolean;
  readonly commitBehavior?: "clear" | "reset" | "select";
  readonly isDisabled?: boolean;
  readonly isReadOnly?: boolean;
  readonly isInvalid?: boolean;
  readonly errorMessage?: ReactNode;
  readonly firstDayOfWeek?: "sun" | "mon" | "tue" | "wed" | "thu" | "fri" | "sat";
  readonly weeksInMonth?: number;
  readonly id?: string;
  readonly className?: string;
  readonly "aria-label"?: string;
  readonly "aria-labelledby"?: string;
  readonly "aria-describedby"?: string;
}

function toOptionalRacRangeValue(
  value: CphDateRange | null | undefined,
): { start: CalendarDate; end: CalendarDate } | null | undefined {
  if (value === undefined) return undefined;
  return value === null ? null : { start: toRacDate(value.start), end: toRacDate(value.end) };
}

function toOptionalRacValue(
  value: CphDateTime | null | undefined,
): CalendarDate | null | undefined {
  if (value === undefined) return undefined;
  return value === null ? null : toRacDate(value);
}

export function CphRangeCalendar(props: Readonly<CphRangeCalendarProps>): ReactElement {
  const {
    value,
    defaultValue,
    onChange,
    focusedValue,
    defaultFocusedValue,
    onFocusChange,
    minValue,
    maxValue,
    isDateUnavailable,
    allowsNonContiguousRanges,
    commitBehavior,
    isDisabled,
    isReadOnly,
    isInvalid,
    errorMessage,
    firstDayOfWeek,
    weeksInMonth = 6,
    id,
    className,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    "aria-describedby": ariaDescribedBy,
  } = props;

  const racValue = useMemo(() => toOptionalRacRangeValue(value), [value]);

  const racDefaultValue = useMemo(
    () => toOptionalRacRangeValue(value === undefined ? defaultValue : undefined),
    [value, defaultValue],
  );

  const racFocusedValue = useMemo(() => toOptionalRacValue(focusedValue), [focusedValue]);
  const racDefaultFocusedValue = useMemo(
    () => toOptionalRacValue(focusedValue === undefined ? defaultFocusedValue : undefined),
    [focusedValue, defaultFocusedValue],
  );

  const racMinValue = useMemo(
    () => (minValue === undefined ? undefined : toRacDate(minValue)),
    [minValue],
  );
  const racMaxValue = useMemo(
    () => (maxValue === undefined ? undefined : toRacDate(maxValue)),
    [maxValue],
  );

  const wrappedUnavailable = useMemo(
    () =>
      isDateUnavailable === undefined
        ? undefined
        : (date: CalendarDate, anchorDate: CalendarDate | null) => {
            try {
              return isDateUnavailable(
                fromRacDate(date),
                anchorDate === null ? null : fromRacDate(anchorDate),
              );
            } catch {
              return false;
            }
          },
    [isDateUnavailable],
  );

  const rangeCalendarProps = {
    id,
    "aria-label":
      ariaLabel !== undefined || ariaLabelledBy === undefined
        ? (ariaLabel ?? "Calendar range")
        : undefined,
    "aria-labelledby": ariaLabelledBy,
    "aria-describedby": ariaDescribedBy,
    value: racValue,
    defaultValue: racDefaultValue,
    onChange:
      onChange === undefined
        ? undefined
        : (next: { start: DateValue; end: DateValue }) =>
            onChange({ start: fromRacDate(next.start), end: fromRacDate(next.end) }),
    focusedValue: racFocusedValue,
    defaultFocusedValue: racDefaultFocusedValue,
    onFocusChange:
      onFocusChange === undefined
        ? undefined
        : (next: DateValue) => onFocusChange(fromRacDate(next)),
    minValue: racMinValue,
    maxValue: racMaxValue,
    isDateUnavailable: wrappedUnavailable,
    allowsNonContiguousRanges,
    commitBehavior,
    isDisabled,
    isReadOnly,
    isInvalid,
    firstDayOfWeek,
    weeksInMonth,
    className: composeClassName("cph-calendar cph-range-calendar", className),
  } as Partial<ReactComponentProps<typeof RangeCalendar>> as ReactComponentProps<
    typeof RangeCalendar
  >;

  return (
    <RangeCalendar {...rangeCalendarProps}>
      <CalendarHeaderBar />
      <CalendarGridContent />
      {errorMessage !== undefined ? (
        <Text slot="errorMessage" className="cph-calendar__error">
          <TriangleAlert size={14} aria-hidden="true" /> {errorMessage}
        </Text>
      ) : null}
    </RangeCalendar>
  );
}
