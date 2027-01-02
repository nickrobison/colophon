import type { CphDateTime } from "@nickrobison/colophon";
import type { DateValue } from "react-aria-components";

import { dateFromRac, dateToRac } from "./bridge";
import type { CphFieldValidator } from "./types";

export function toRacValue(value: CphDateTime | null | undefined): DateValue | null | undefined {
  if (value === undefined) return undefined;
  return value === null ? null : dateToRac(value);
}

export function toRacDefaultValue(
  value: CphDateTime | null | undefined,
  defaultValue: CphDateTime | null | undefined,
): DateValue | null | undefined {
  if (value !== undefined || defaultValue === undefined) return undefined;
  return defaultValue === null ? null : dateToRac(defaultValue);
}

export function toRacMinValue(value: CphDateTime | undefined): DateValue | undefined {
  return value === undefined ? undefined : dateToRac(value);
}

export function toRacMaxValue(value: CphDateTime | undefined): DateValue | undefined {
  return value === undefined ? undefined : dateToRac(value);
}

export function createDateValidate(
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

export function createDateUnavailable(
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
