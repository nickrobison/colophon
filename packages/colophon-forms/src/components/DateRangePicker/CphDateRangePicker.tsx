import {
  CphRangeCalendar,
  compareCalendarDates,
  composeClassName,
  useCphDensityValue,
  type CphDateRange,
} from "@nickrobison/colophon";
import { CalendarIcon, TriangleAlert } from "lucide-react";
import { useMemo, type ComponentProps, type ReactElement } from "react";
import {
  Button,
  DateInput,
  DateSegment,
  DateRangePicker,
  FieldError,
  Group,
  Label,
  Popover,
  Text,
  type DateValue,
} from "react-aria-components";

import { dateFromRac, dateToRac } from "../DateTime/bridge";
import type { CphDateRangeFieldProps } from "../DateTime/types";

export interface CphDateRangePickerProps extends CphDateRangeFieldProps {}

export function CphDateRangePicker(props: Readonly<CphDateRangePickerProps>): ReactElement {
  const {
    label,
    help,
    marker,
    errorMessage,
    value,
    defaultValue,
    onChange,
    onBlur,
    validate,
    minValue,
    maxValue,
    isDateUnavailable,
    allowsNonContiguousRanges,
    commitBehavior,
    isDisabled,
    isRequired,
    isInvalid,
    isReadOnly,
    startName,
    endName,
    form,
    id,
    placeholderValue,
    shouldForceLeadingZeros,
    isOpen,
    defaultOpen,
    onOpenChange,
    shouldCloseOnSelect,
    placement,
    className = "",
  } = props;

  const racValue = useMemo(() => {
    if (value === undefined) return undefined;
    return value === null
      ? null
      : {
          start: dateToRac(value.start),
          end: dateToRac(value.end),
        };
  }, [value]);

  const racDefaultValue = useMemo(() => {
    if (value !== undefined || defaultValue === undefined) return undefined;
    return defaultValue === null
      ? null
      : {
          start: dateToRac(defaultValue.start),
          end: dateToRac(defaultValue.end),
        };
  }, [value, defaultValue]);

  const racMinValue = useMemo(
    () => (minValue === undefined ? undefined : dateToRac(minValue)),
    [minValue],
  );
  const racMaxValue = useMemo(
    () => (maxValue === undefined ? undefined : dateToRac(maxValue)),
    [maxValue],
  );
  const racPlaceholderValue = useMemo(
    () => (placeholderValue === undefined ? undefined : dateToRac(placeholderValue)),
    [placeholderValue],
  );

  const wrappedValidate = (racRange: { start: DateValue; end: DateValue }) => {
    const range: CphDateRange = {
      start: dateFromRac(racRange.start),
      end: dateFromRac(racRange.end),
    };
    if (validate !== undefined) {
      const custom = validate(range);
      if (custom !== undefined && custom !== null && custom !== true) {
        return custom;
      }
      if (compareCalendarDates(range.end, range.start) < 0) {
        return "Choose an end date on or after the start date.";
      }
      return custom ?? true;
    }
    if (compareCalendarDates(range.end, range.start) < 0) {
      return "Choose an end date on or after the start date.";
    }
    return true;
  };

  const wrappedUnavailable = useMemo(() => {
    if (isDateUnavailable === undefined) return undefined;
    return (date: DateValue, anchorDate: DateValue | null) => {
      try {
        return isDateUnavailable(
          dateFromRac(date),
          anchorDate === null ? null : dateFromRac(anchorDate),
        );
      } catch {
        return false;
      }
    };
  }, [isDateUnavailable]);

  const forwarded = {
    ...(racValue !== undefined && { value: racValue }),
    ...(racDefaultValue !== undefined && { defaultValue: racDefaultValue }),
    ...(onChange !== undefined && {
      onChange: (next: { start: DateValue; end: DateValue } | null) => {
        if (next === null) {
          onChange(null);
        } else {
          onChange({
            start: dateFromRac(next.start),
            end: dateFromRac(next.end),
          });
        }
      },
    }),
    ...(onBlur !== undefined && { onBlur }),
    validate: wrappedValidate,
    ...(isDisabled !== undefined && { isDisabled }),
    ...(isRequired !== undefined && { isRequired }),
    ...(isInvalid !== undefined && { isInvalid }),
    ...(isReadOnly !== undefined && { isReadOnly }),
    ...(startName !== undefined && { startName }),
    ...(endName !== undefined && { endName }),
    ...(form !== undefined && { form }),
    ...(id !== undefined && { id }),
    ...(racMinValue !== undefined && { minValue: racMinValue }),
    ...(racMaxValue !== undefined && { maxValue: racMaxValue }),
    ...(wrappedUnavailable !== undefined && {
      isDateUnavailable: wrappedUnavailable,
    }),
    ...(allowsNonContiguousRanges !== undefined && { allowsNonContiguousRanges }),
    ...(commitBehavior !== undefined && { commitBehavior }),
    ...(racPlaceholderValue !== undefined && { placeholderValue: racPlaceholderValue }),
    ...(shouldForceLeadingZeros !== undefined && { shouldForceLeadingZeros }),
    ...(isOpen !== undefined && { isOpen }),
    ...(defaultOpen !== undefined && { defaultOpen }),
    ...(onOpenChange !== undefined && { onOpenChange }),
    ...(shouldCloseOnSelect !== undefined && { shouldCloseOnSelect }),
    ...(placement !== undefined && { placement }),
  } as Partial<ComponentProps<typeof DateRangePicker>>;

  return (
    <DateRangePicker
      validationBehavior="aria"
      granularity="day"
      {...forwarded}
      className={composeClassName("cph-field", className)}
    >
      <div className="cph-field__label-line">
        <Label className="cph-field__label">{label}</Label>
        {marker && (
          <span className="cph-field__marker">
            {marker === "required" ? "Required" : "Optional"}
          </span>
        )}
      </div>
      {help && (
        <Text slot="description" className="cph-field__help">
          {help}
        </Text>
      )}
      <Group className="cph-field__control cph-date-range-picker__group">
        <div className="cph-date-range-picker__inputs">
          <DateInput slot="start" className="cph-date-range-picker__input">
            {(segment) => <DateSegment segment={segment} className="cph-field__date-segment" />}
          </DateInput>
          <span aria-hidden="true" className="cph-date-range-picker__separator">
            –
          </span>
          <DateInput slot="end" className="cph-date-range-picker__input">
            {(segment) => <DateSegment segment={segment} className="cph-field__date-segment" />}
          </DateInput>
        </div>
        <Button className="cph-date-range-picker__trigger" aria-label={`Open ${label} calendar`}>
          <CalendarIcon size={16} aria-hidden="true" />
        </Button>
      </Group>
      <FieldError className="cph-field__error">
        {({ validationErrors }) => (
          <span role="alert">
            <TriangleAlert size={14} aria-hidden="true" />{" "}
            {validationErrors[0] ?? errorMessage ?? "Enter a valid date range."}
          </span>
        )}
      </FieldError>
      <Popover
        className="cph-date-picker__popover"
        data-density={useCphDensityValue()}
        placement={placement ?? "bottom start"}
      >
        <CphRangeCalendar aria-label={label} weeksInMonth={6} />
      </Popover>
    </DateRangePicker>
  );
}
