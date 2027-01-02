import {
  CphCalendar,
  composeClassName,
  useCphDensityValue,
  type CphDateTime,
} from "@nickrobison/colophon";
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
import type { CphFieldValidator, CphSharedDateFieldProps } from "../DateTime/types";
import type { CphFieldMarker } from "../Field/CphField";

export interface CphDatePickerProps extends CphSharedDateFieldProps {
  readonly marker?: CphFieldMarker;
  readonly isOpen?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (isOpen: boolean) => void;
  readonly shouldCloseOnSelect?: boolean;
  readonly placement?: ComponentProps<typeof Popover>["placement"];
}

function toRacValue(value: CphDateTime | null | undefined): DateValue | null | undefined {
  if (value === undefined) return undefined;
  return value === null ? null : dateToRac(value);
}

function toRacDefaultValue(
  value: CphDateTime | null | undefined,
  defaultValue: CphDateTime | null | undefined,
): DateValue | null | undefined {
  if (value !== undefined || defaultValue === undefined) return undefined;
  return defaultValue === null ? null : dateToRac(defaultValue);
}

function toRacMinValue(value: CphDateTime | undefined): DateValue | undefined {
  return value === undefined ? undefined : dateToRac(value);
}

function toRacMaxValue(value: CphDateTime | undefined): DateValue | undefined {
  return value === undefined ? undefined : dateToRac(value);
}

function createValidate(
  validate: CphFieldValidator<CphDateTime> | undefined,
): ((value: DateValue) => string | string[] | true | null | undefined) | undefined {
  if (validate === undefined) return undefined;
  return (racInput: DateValue) => {
    try {
      return validate(dateFromRac(racInput));
    } catch {
      return "Enter a valid date.";
    }
  };
}

function createUnavailable(
  isDateUnavailable: ((date: CphDateTime) => boolean) | undefined,
): ((date: DateValue) => boolean) | undefined {
  if (isDateUnavailable === undefined) return undefined;
  return (date: DateValue) => {
    try {
      return isDateUnavailable(dateFromRac(date));
    } catch {
      return false;
    }
  };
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

  const racValue = useMemo(() => toRacValue(value), [value]);
  const racDefaultValue = useMemo(
    () => toRacDefaultValue(value, defaultValue),
    [value, defaultValue],
  );
  const racMinValue = useMemo(() => toRacMinValue(minValue), [minValue]);
  const racMaxValue = useMemo(() => toRacMaxValue(maxValue), [maxValue]);
  const wrappedValidate = useMemo(() => createValidate(validate), [validate]);
  const wrappedUnavailable = useMemo(
    () => createUnavailable(isDateUnavailable),
    [isDateUnavailable],
  );

  const inputId = id === undefined ? undefined : `${id}-input`;

  const forwarded = {
    value: racValue,
    defaultValue: racDefaultValue,
    onChange:
      onChange === undefined
        ? undefined
        : (next: DateValue) => {
            if (next === null) {
              onChange(null);
            } else {
              onChange(dateFromRac(next));
            }
          },
    onBlur,
    validate: wrappedValidate,
    isDisabled,
    isRequired,
    isInvalid,
    id,
    isReadOnly,
    name,
    minValue: racMinValue,
    maxValue: racMaxValue,
    isDateUnavailable: wrappedUnavailable,
    isOpen,
    defaultOpen,
    onOpenChange,
    shouldCloseOnSelect,
    placement,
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
