import { composeClassName, type CphDateTime } from "@nickrobison/colophon";
import { TriangleAlert } from "lucide-react";
import { useMemo, type ComponentProps, type ReactElement } from "react";
import { DateField, FieldError, Group, Label, Text, type DateValue } from "react-aria-components";

import { dateFromRac, dateToRac } from "../DateTime/bridge";
import { DateSegmentInput } from "../DateTime/DateSegmentInput";
import type { CphFieldValidator, CphSharedDateFieldProps } from "../DateTime/types";

export type CphDateValue = CphDateTime | null;

export interface CphDateFieldProps extends CphSharedDateFieldProps {}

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

function createDateValidate(
  validate: CphFieldValidator<CphDateTime> | undefined,
): ((value: DateValue) => string | string[] | true | null | undefined) | undefined {
  if (validate === undefined) return undefined;
  return (racValue: DateValue) => {
    try {
      return validate(dateFromRac(racValue));
    } catch {
      return "Enter a valid date.";
    }
  };
}

function createDateUnavailable(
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

export function CphDateField(props: Readonly<CphDateFieldProps>): ReactElement {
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
  } = props;

  const racValue = useMemo(() => toRacValue(value), [value]);
  const racDefaultValue = useMemo(
    () => toRacDefaultValue(value, defaultValue),
    [value, defaultValue],
  );
  const racMinValue = useMemo(() => toRacMinValue(minValue), [minValue]);
  const racMaxValue = useMemo(() => toRacMaxValue(maxValue), [maxValue]);
  const wrappedValidate = useMemo(() => createDateValidate(validate), [validate]);
  const wrappedUnavailable = useMemo(
    () => createDateUnavailable(isDateUnavailable),
    [isDateUnavailable],
  );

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
    id,
    validate: wrappedValidate,
    isDisabled,
    isRequired,
    isInvalid,
    isReadOnly,
    name,
    minValue: racMinValue,
    maxValue: racMaxValue,
    isDateUnavailable: wrappedUnavailable,
  } as Partial<ComponentProps<typeof DateField>>;

  return (
    <DateField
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
        {id !== undefined ? <DateSegmentInput inputId={id} /> : <DateSegmentInput />}
      </Group>
      <FieldError className="cph-field__error">
        {({ validationErrors }) => (
          <span role="alert">
            <TriangleAlert size={14} aria-hidden="true" />{" "}
            {validationErrors[0] ?? errorMessage ?? "Enter a valid date."}
          </span>
        )}
      </FieldError>
    </DateField>
  );
}
