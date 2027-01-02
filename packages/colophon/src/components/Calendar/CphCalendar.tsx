import type { CalendarDate } from "@internationalized/date";
import { TriangleAlert } from "lucide-react";
import {
  useMemo,
  type ComponentProps as ReactComponentProps,
  type ReactElement,
  type ReactNode,
} from "react";
import { Calendar, Text, type DateValue } from "react-aria-components";

import { fromRacDate, toRacDate } from "../../datetime/rac";
import type { CphDateTime } from "../../datetime/types";
import { composeClassName } from "../../utils/composeClassName";
import { CalendarHeaderBar, CalendarGridContent } from "./CalendarInternals";

export interface CphCalendarProps {
  readonly value?: CphDateTime | null;
  readonly defaultValue?: CphDateTime | null;
  readonly onChange?: (value: CphDateTime) => void;
  readonly focusedValue?: CphDateTime | null;
  readonly defaultFocusedValue?: CphDateTime | null;
  readonly onFocusChange?: (value: CphDateTime) => void;
  readonly minValue?: CphDateTime;
  readonly maxValue?: CphDateTime;
  readonly isDateUnavailable?: (date: CphDateTime) => boolean;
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

function toOptionalRacValue(
  value: CphDateTime | null | undefined,
): CalendarDate | null | undefined {
  if (value === undefined) return undefined;
  return value === null ? null : toRacDate(value);
}

function createCalendarUnavailable(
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

export function CphCalendar(props: Readonly<CphCalendarProps>): ReactElement {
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

  const racValue = useMemo(() => toOptionalRacValue(value), [value]);
  const racDefaultValue = useMemo(
    () => toOptionalRacValue(value === undefined ? defaultValue : undefined),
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
    () => createCalendarUnavailable(isDateUnavailable),
    [isDateUnavailable],
  );

  const calendarProps = {
    id,
    "aria-label":
      ariaLabel !== undefined || ariaLabelledBy === undefined
        ? (ariaLabel ?? "Calendar")
        : undefined,
    "aria-labelledby": ariaLabelledBy,
    "aria-describedby": ariaDescribedBy,
    value: racValue,
    defaultValue: racDefaultValue,
    onChange: onChange === undefined ? undefined : (next: DateValue) => onChange(fromRacDate(next)),
    focusedValue: racFocusedValue,
    defaultFocusedValue: racDefaultFocusedValue,
    onFocusChange:
      onFocusChange === undefined
        ? undefined
        : (next: DateValue) => onFocusChange(fromRacDate(next)),
    minValue: racMinValue,
    maxValue: racMaxValue,
    isDateUnavailable: wrappedUnavailable,
    isDisabled,
    isReadOnly,
    isInvalid,
    firstDayOfWeek,
    weeksInMonth,
    className: composeClassName("cph-calendar", className),
  } as Partial<ReactComponentProps<typeof Calendar>> as ReactComponentProps<typeof Calendar>;

  return (
    <Calendar {...calendarProps}>
      <CalendarHeaderBar />
      <CalendarGridContent />
      {errorMessage !== undefined ? (
        <Text slot="errorMessage" className="cph-calendar__error">
          <TriangleAlert size={14} aria-hidden="true" /> {errorMessage}
        </Text>
      ) : null}
    </Calendar>
  );
}
