import { TriangleAlert } from "lucide-react";
import { useMemo, type ReactElement, type ReactNode } from "react";
import { Calendar, Text } from "react-aria-components";

import { fromRacDate, toRacDate } from "../../datetime/rac";
import type { CphDateTime } from "../../datetime/types";
import {
  buildCalendarProps,
  createCalendarUnavailable,
  toOptionalRacValue,
} from "./calendarHelpers";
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
  const calendarProps = buildCalendarProps({
    id,
    ariaLabel,
    ariaLabelledBy,
    ariaDescribedBy,
    racValue,
    racDefaultValue,
    onChange,
    fromRacDate,
    racFocusedValue,
    racDefaultFocusedValue,
    onFocusChange,
    racMinValue,
    racMaxValue,
    isDateUnavailable: createCalendarUnavailable(isDateUnavailable),
    isDisabled,
    isReadOnly,
    isInvalid,
    firstDayOfWeek,
    weeksInMonth,
    className,
  } as Parameters<typeof buildCalendarProps>[0]);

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
