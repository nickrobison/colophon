import { composeClassName, timeOnReferenceDate } from "@nickrobison/colophon";
import { TriangleAlert } from "lucide-react";
import { useMemo, type ComponentProps, type ReactElement } from "react";
import { FieldError, Group, Label, Text, TimeField, type DateValue } from "react-aria-components";

import { dateTimeFromRac, dateTimeToRac } from "../DateTime/bridge";
import { DateSegmentInput } from "../DateTime/DateSegmentInput";
import type { CphTimeFieldProps } from "../DateTime/types";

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

  const racValue = useMemo(() => {
    if (value === undefined) return undefined;
    return value === null ? null : dateTimeToRac(value);
  }, [value]);

  const racDefaultValue = useMemo(() => {
    if (value !== undefined || defaultValue === undefined) return undefined;
    return defaultValue === null ? null : dateTimeToRac(defaultValue);
  }, [value, defaultValue]);

  const racPlaceholderValue = useMemo(() => {
    if (placeholderValue === undefined) return undefined;
    return dateTimeToRac(
      referenceDate === null
        ? placeholderValue
        : timeOnReferenceDate(referenceDate, placeholderValue, targetZone),
    );
  }, [placeholderValue, referenceDate, targetZone]);

  const racMinValue = useMemo(() => {
    if (props.minValue === undefined) return undefined;
    return dateTimeToRac(
      timeOnReferenceDate(referenceDate ?? props.minValue, props.minValue, targetZone),
    );
  }, [props.minValue, referenceDate, targetZone]);

  const racMaxValue = useMemo(() => {
    if (props.maxValue === undefined) return undefined;
    return dateTimeToRac(
      timeOnReferenceDate(referenceDate ?? props.maxValue, props.maxValue, targetZone),
    );
  }, [props.maxValue, referenceDate, targetZone]);

  const wrappedValidate = useMemo(() => {
    if (validate === undefined) return undefined;
    return (racInput: NonNullable<ComponentProps<typeof TimeField>["value"]>) => {
      try {
        return validate(
          dateTimeFromRac(racInput as Parameters<typeof dateTimeFromRac>[0], targetZone),
        );
      } catch {
        return "Enter a valid time.";
      }
    };
  }, [validate, targetZone]);

  const inputId = id === undefined ? undefined : `${id}-input`;

  const forwarded = {
    ...(racValue !== undefined && { value: racValue }),
    ...(racDefaultValue !== undefined && { defaultValue: racDefaultValue }),
    ...(onChange !== undefined && {
      onChange: (next: DateValue) => {
        if (next === null) {
          onChange(null);
        } else {
          onChange(dateTimeFromRac(next as Parameters<typeof dateTimeFromRac>[0], targetZone));
        }
      },
    }),
    ...(onBlur !== undefined && { onBlur }),
    ...(id !== undefined && { id }),
    ...(validate !== undefined && wrappedValidate !== undefined && { validate: wrappedValidate }),
    ...(isDisabled !== undefined && { isDisabled }),
    ...(isRequired !== undefined && { isRequired }),
    ...(isInvalid !== undefined && { isInvalid }),
    ...(isReadOnly !== undefined && { isReadOnly }),
    ...(name !== undefined && { name }),
    ...(form !== undefined && { form }),
    ...(racMinValue !== undefined && { minValue: racMinValue }),
    ...(racMaxValue !== undefined && { maxValue: racMaxValue }),
    ...(racPlaceholderValue !== undefined && { placeholderValue: racPlaceholderValue }),
    ...(shouldForceLeadingZeros !== undefined && { shouldForceLeadingZeros }),
    ...(hourCycle !== undefined && { hourCycle }),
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
