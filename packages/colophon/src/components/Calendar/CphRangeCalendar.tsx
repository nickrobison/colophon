import { TriangleAlert } from "lucide-react";
import { useMemo, type ReactElement, type ReactNode } from "react";
import { RangeCalendar, Text } from "react-aria-components";

import { fromRacDate, toRacDate } from "../../datetime/rac";
import type { CphDateRange, CphDateTime } from "../../datetime/types";
import {
  buildRangeCalendarProps,
  createRangeUnavailable,
  toOptionalRacRangeValue,
  toOptionalRacValue,
} from "./calendarHelpers";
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

  const rangeCalendarProps = buildRangeCalendarProps({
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
    isDateUnavailable: createRangeUnavailable(isDateUnavailable),
    allowsNonContiguousRanges,
    commitBehavior,
    isDisabled,
    isReadOnly,
    isInvalid,
    firstDayOfWeek,
    weeksInMonth,
    className,
  } as Parameters<typeof buildRangeCalendarProps>[0]);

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
