import { CphCalendar, composeClassName, useCphDensityValue } from "@nickrobison/colophon";
import { CalendarIcon, TriangleAlert } from "lucide-react";
import { useMemo, type ComponentProps, type ReactElement } from "react";
import {
  Button,
  DatePicker,
  FieldError,
  Group,
  Label,
  Popover,
  Text,
  type DateValue,
} from "react-aria-components";

import { dateFromRac, dateToRac } from "../DateTime/bridge";
import { DateSegmentInput } from "../DateTime/DateSegmentInput";
import type { CphSharedDateFieldProps } from "../DateTime/types";
import type { CphFieldMarker } from "../Field/CphField";

export interface CphDatePickerProps extends CphSharedDateFieldProps {
  readonly marker?: CphFieldMarker;
  readonly isOpen?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (isOpen: boolean) => void;
  readonly shouldCloseOnSelect?: boolean;
  readonly placement?: ComponentProps<typeof Popover>["placement"];
}

export function CphDatePicker(props: Readonly<CphDatePickerProps>): ReactElement {
  const {
    label,
    help,
    marker,
    value,
    defaultValue,
    onChange,
    onBlur,
    id,
    validate,
    isDisabled,
    isRequired,
    isInvalid,
    isReadOnly,
    name,
    className = "",
    errorMessage,
    minValue,
    maxValue,
    isDateUnavailable,
    isOpen,
    defaultOpen,
    onOpenChange,
    shouldCloseOnSelect,
    placement,
  } = props;

  const racValue = useMemo(() => {
    if (value === undefined) return undefined;
    return value === null ? null : dateToRac(value);
  }, [value]);

  const racDefaultValue = useMemo(() => {
    if (value !== undefined || defaultValue === undefined) return undefined;
    return defaultValue === null ? null : dateToRac(defaultValue);
  }, [value, defaultValue]);

  const racMinValue = useMemo(
    () => (minValue === undefined ? undefined : dateToRac(minValue)),
    [minValue],
  );
  const racMaxValue = useMemo(
    () => (maxValue === undefined ? undefined : dateToRac(maxValue)),
    [maxValue],
  );

  const wrappedValidate = useMemo(() => {
    if (validate === undefined) return undefined;
    return (racInput: NonNullable<ComponentProps<typeof DatePicker>["value"]>) => {
      try {
        return validate(dateFromRac(racInput));
      } catch {
        return "Enter a valid date.";
      }
    };
  }, [validate]);

  const wrappedUnavailable = useMemo(() => {
    if (isDateUnavailable === undefined) return undefined;
    return (date: DateValue) => {
      try {
        return isDateUnavailable(dateFromRac(date));
      } catch {
        return false;
      }
    };
  }, [isDateUnavailable]);

  const inputId = id === undefined ? undefined : `${id}-input`;

  const forwarded = {
    ...(racValue !== undefined && { value: racValue }),
    ...(racDefaultValue !== undefined && { defaultValue: racDefaultValue }),
    ...(onChange !== undefined && {
      onChange: (next: DateValue) => {
        if (next === null) {
          onChange(null);
        } else {
          onChange(dateFromRac(next));
        }
      },
    }),
    ...(onBlur !== undefined && { onBlur }),
    ...(wrappedValidate !== undefined && { validate: wrappedValidate }),
    ...(isDisabled !== undefined && { isDisabled }),
    ...(isRequired !== undefined && { isRequired }),
    ...(isInvalid !== undefined && { isInvalid }),
    ...(id !== undefined && { id }),
    ...(isReadOnly !== undefined && { isReadOnly }),
    ...(name !== undefined && { name }),
    ...(racMinValue !== undefined && { minValue: racMinValue }),
    ...(racMaxValue !== undefined && { maxValue: racMaxValue }),
    ...(wrappedUnavailable !== undefined && { isDateUnavailable: wrappedUnavailable }),
    ...(isOpen !== undefined && { isOpen }),
    ...(defaultOpen !== undefined && { defaultOpen }),
    ...(onOpenChange !== undefined && { onOpenChange }),
    ...(shouldCloseOnSelect !== undefined && { shouldCloseOnSelect }),
    ...(placement !== undefined && { placement }),
  } as Partial<ComponentProps<typeof DatePicker>>;

  return (
    <DatePicker
      validationBehavior="aria"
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
      <Group className="cph-field__control cph-field__date-group">
        {inputId !== undefined ? <DateSegmentInput inputId={inputId} /> : <DateSegmentInput />}
        <Button className="cph-date-picker__trigger" aria-label={`Open ${label} calendar`}>
          <CalendarIcon size={16} aria-hidden="true" />
        </Button>
      </Group>
      <FieldError className="cph-field__error">
        {({ validationErrors }) => (
          <span role="alert">
            <TriangleAlert size={14} aria-hidden="true" />{" "}
            {validationErrors[0] ?? errorMessage ?? "Enter a valid date."}
          </span>
        )}
      </FieldError>
      <Popover
        className="cph-date-picker__popover"
        data-density={useCphDensityValue()}
        placement={placement ?? "bottom start"}
      >
        <CphCalendar aria-label={label} weeksInMonth={6} />
      </Popover>
    </DatePicker>
  );
}
