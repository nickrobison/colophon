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

  const racValue = useMemo(() => {
    if (value === undefined) return undefined;
    return value === null
      ? null
      : {
          start: toRacDate(value.start),
          end: toRacDate(value.end),
        };
  }, [value]);

  const racDefaultValue = useMemo(() => {
    if (value !== undefined || defaultValue === undefined) return undefined;
    return defaultValue === null
      ? null
      : {
          start: toRacDate(defaultValue.start),
          end: toRacDate(defaultValue.end),
        };
  }, [value, defaultValue]);

  const racFocusedValue = useMemo(() => {
    if (focusedValue === undefined) return undefined;
    return focusedValue === null ? null : toRacDate(focusedValue);
  }, [focusedValue]);

  const racDefaultFocusedValue = useMemo(() => {
    if (focusedValue !== undefined || defaultFocusedValue === undefined) return undefined;
    return defaultFocusedValue === null ? null : toRacDate(defaultFocusedValue);
  }, [focusedValue, defaultFocusedValue]);

  const racMinValue = useMemo(
    () => (minValue === undefined ? undefined : toRacDate(minValue)),
    [minValue],
  );
  const racMaxValue = useMemo(
    () => (maxValue === undefined ? undefined : toRacDate(maxValue)),
    [maxValue],
  );

  const wrappedUnavailable = useMemo(() => {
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
  }, [isDateUnavailable]);

  const rangeCalendarProps = {
    ...(id !== undefined ? { id } : {}),
    ...(ariaLabel !== undefined || ariaLabelledBy === undefined
      ? { "aria-label": ariaLabel ?? "Calendar range" }
      : {}),
    ...(ariaLabelledBy !== undefined ? { "aria-labelledby": ariaLabelledBy } : {}),
    ...(ariaDescribedBy !== undefined ? { "aria-describedby": ariaDescribedBy } : {}),
    ...(racValue !== undefined ? { value: racValue } : {}),
    ...(racDefaultValue !== undefined ? { defaultValue: racDefaultValue } : {}),
    ...(onChange !== undefined
      ? {
          onChange: (next: { start: DateValue; end: DateValue }) =>
            onChange({ start: fromRacDate(next.start), end: fromRacDate(next.end) }),
        }
      : {}),
    ...(racFocusedValue !== undefined ? { focusedValue: racFocusedValue } : {}),
    ...(racDefaultFocusedValue !== undefined
      ? { defaultFocusedValue: racDefaultFocusedValue }
      : {}),
    ...(onFocusChange !== undefined
      ? { onFocusChange: (next: DateValue) => onFocusChange(fromRacDate(next)) }
      : {}),
    ...(racMinValue !== undefined ? { minValue: racMinValue } : {}),
    ...(racMaxValue !== undefined ? { maxValue: racMaxValue } : {}),
    ...(wrappedUnavailable !== undefined ? { isDateUnavailable: wrappedUnavailable } : {}),
    ...(allowsNonContiguousRanges !== undefined ? { allowsNonContiguousRanges } : {}),
    ...(commitBehavior !== undefined ? { commitBehavior } : {}),
    ...(isDisabled !== undefined ? { isDisabled } : {}),
    ...(isReadOnly !== undefined ? { isReadOnly } : {}),
    ...(isInvalid !== undefined ? { isInvalid } : {}),
    ...(firstDayOfWeek !== undefined ? { firstDayOfWeek } : {}),
    weeksInMonth,
    className: composeClassName("cph-calendar cph-range-calendar", className),
  } as ReactComponentProps<typeof RangeCalendar>;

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
