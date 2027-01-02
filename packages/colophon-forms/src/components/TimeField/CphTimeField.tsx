import { composeClassName, timeOnReferenceDate, type CphDateTime } from "@nickrobison/colophon";
import { TriangleAlert } from "lucide-react";
import { useMemo, type ComponentProps, type ReactElement } from "react";
import { FieldError, Group, Label, Text, TimeField, type DateValue } from "react-aria-components";

import { dateTimeFromRac, dateTimeToRac } from "../DateTime/bridge";
import { DateSegmentInput } from "../DateTime/DateSegmentInput";
import type { CphFieldValidator, CphTimeFieldProps } from "../DateTime/types";

function toRacTimeValue(
  value: CphDateTime | null | undefined,
): ReturnType<typeof dateTimeToRac> | null | undefined {
  if (value === undefined) return undefined;
  return value === null ? null : dateTimeToRac(value);
}

function toRacTimeDefaultValue(
  value: CphDateTime | null | undefined,
  defaultValue: CphDateTime | null | undefined,
): ReturnType<typeof dateTimeToRac> | null | undefined {
  if (value !== undefined || defaultValue === undefined) return undefined;
  return defaultValue === null ? null : dateTimeToRac(defaultValue);
}

function toRacTimePlaceholder(
  placeholderValue: CphDateTime | undefined,
  referenceDate: CphDateTime | null,
  targetZone: string,
): ReturnType<typeof dateTimeToRac> | undefined {
  if (placeholderValue === undefined) return undefined;
  return dateTimeToRac(
    referenceDate === null
      ? placeholderValue
      : timeOnReferenceDate(referenceDate, placeholderValue, targetZone),
  );
}

function toRacTimeBound(
  value: CphDateTime | undefined,
  referenceDate: CphDateTime | null,
  targetZone: string,
): ReturnType<typeof dateTimeToRac> | undefined {
  if (value === undefined) return undefined;
  return dateTimeToRac(timeOnReferenceDate(referenceDate ?? value, value, targetZone));
}

function createTimeValidate(
  validate: CphFieldValidator<CphDateTime> | undefined,
  targetZone: string,
): ((value: DateValue) => string | string[] | true | null | undefined) | undefined {
  if (validate === undefined) return undefined;
  return (racValue: DateValue) => {
    try {
      return validate(
        dateTimeFromRac(racValue as Parameters<typeof dateTimeFromRac>[0], targetZone),
      );
    } catch {
      return "Enter a valid time.";
    }
  };
}

export function CphTimeField(props: Readonly<CphTimeFieldProps>): ReactElement {
  const {
    label,
    help,
    marker,
    errorMessage,
    value,
    defaultValue,
    onChange,
    onBlur,
    timeZone,
    granularity = "minute",
    hourCycle,
    placeholderValue,
    shouldForceLeadingZeros,
    validate,
    isDisabled,
    isRequired,
    isInvalid,
    isReadOnly,
    name,
    form,
    id,
    className = "",
  } = props;

  const referenceDate = useMemo(() => {
    if (value !== undefined && value !== null) return value;
    if (defaultValue !== undefined && defaultValue !== null) return defaultValue;
    return null;
  }, [value, defaultValue]);

  const targetZone = useMemo(() => {
    if (timeZone !== undefined) return timeZone;
    if (referenceDate !== null) return referenceDate.zoneName ?? "local";
    return "local";
  }, [timeZone, referenceDate]);

  const racValue = useMemo(() => toRacTimeValue(value), [value]);
  const racDefaultValue = useMemo(
    () => toRacTimeDefaultValue(value, defaultValue),
    [value, defaultValue],
  );

  const racPlaceholderValue = useMemo(
    () => toRacTimePlaceholder(placeholderValue, referenceDate, targetZone),
    [placeholderValue, referenceDate, targetZone],
  );

  const racMinValue = useMemo(
    () => toRacTimeBound(props.minValue, referenceDate, targetZone),
    [props.minValue, referenceDate, targetZone],
  );

  const racMaxValue = useMemo(
    () => toRacTimeBound(props.maxValue, referenceDate, targetZone),
    [props.maxValue, referenceDate, targetZone],
  );

  const wrappedValidate = useMemo(
    () => createTimeValidate(validate, targetZone),
    [validate, targetZone],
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
              onChange(dateTimeFromRac(next as Parameters<typeof dateTimeFromRac>[0], targetZone));
            }
          },
    onBlur,
    id,
    validate: wrappedValidate,
    isDisabled,
    isRequired,
    isInvalid,
    isReadOnly,
    name,
    form,
    minValue: racMinValue,
    maxValue: racMaxValue,
    placeholderValue: racPlaceholderValue,
    shouldForceLeadingZeros,
    hourCycle,
    granularity,
  } as Partial<ComponentProps<typeof TimeField>>;

  return (
    <TimeField
      validationBehavior="aria"
      {...forwarded}
      className={composeClassName("cph-field cph-time-field", className)}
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
      </Group>
      <FieldError className="cph-field__error">
        {({ validationErrors }) => (
          <span role="alert">
            <TriangleAlert size={14} aria-hidden="true" />{" "}
            {validationErrors[0] ?? errorMessage ?? "Enter a valid time."}
          </span>
        )}
      </FieldError>
    </TimeField>
  );
}
