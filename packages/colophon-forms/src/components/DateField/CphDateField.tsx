import { composeClassName, type CphDateTime } from "@nickrobison/colophon";
import { TriangleAlert } from "lucide-react";
import { useMemo, type ComponentProps, type ReactElement } from "react";
import { DateField, FieldError, Group, Label, Text, type DateValue } from "react-aria-components";

import { dateFromRac, dateToRac } from "../DateTime/bridge";
import { DateSegmentInput } from "../DateTime/DateSegmentInput";
import type { CphSharedDateFieldProps } from "../DateTime/types";

export type CphDateValue = CphDateTime | null;

export interface CphDateFieldProps extends CphSharedDateFieldProps {}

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
    return (racInput: NonNullable<ComponentProps<typeof DateField>["value"]>) => {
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
    ...(id !== undefined && { id }),
    ...(wrappedValidate !== undefined && { validate: wrappedValidate }),
    ...(isDisabled !== undefined && { isDisabled }),
    ...(isRequired !== undefined && { isRequired }),
    ...(isInvalid !== undefined && { isInvalid }),
    ...(isReadOnly !== undefined && { isReadOnly }),
    ...(name !== undefined && { name }),
    ...(racMinValue !== undefined && { minValue: racMinValue }),
    ...(racMaxValue !== undefined && { maxValue: racMaxValue }),
    ...(wrappedUnavailable !== undefined && { isDateUnavailable: wrappedUnavailable }),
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
