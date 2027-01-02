import type { CphDateRange, CphDateTime } from "@nickrobison/colophon";
import type { FocusEvent, ReactNode } from "react";
import type { Placement } from "react-aria-components";

export type CphFieldValidator<TValue> = (
  value: TValue,
) => string | string[] | true | null | undefined;

import type { CphFieldMarker } from "../Field/CphField";

export type CphSharedDateFieldProps = {
  readonly label: string;
  readonly help?: ReactNode;
  readonly marker?: CphFieldMarker;
  readonly value?: CphDateTime | null;
  readonly defaultValue?: CphDateTime | null;
  readonly onChange?: (value: CphDateTime | null) => void;
  readonly onBlur?: (event: FocusEvent<Element>) => void;
  readonly validate?: CphFieldValidator<CphDateTime>;
  readonly isDisabled?: boolean;
  readonly isRequired?: boolean;
  readonly isInvalid?: boolean;
  readonly isReadOnly?: boolean;
  readonly name?: string;
  readonly form?: string;
  readonly id?: string;
  readonly className?: string;
  readonly errorMessage?: ReactNode;
  readonly minValue?: CphDateTime;
  readonly maxValue?: CphDateTime;
  readonly isDateUnavailable?: (date: CphDateTime) => boolean;
};

export type CphDateRangeFieldProps = {
  readonly label: string;
  readonly help?: ReactNode;
  readonly marker?: CphFieldMarker;
  readonly errorMessage?: ReactNode;
  readonly value?: CphDateRange | null;
  readonly defaultValue?: CphDateRange | null;
  readonly onChange?: (value: CphDateRange | null) => void;
  readonly onBlur?: (event: FocusEvent<Element>) => void;
  readonly validate?: CphFieldValidator<CphDateRange>;
  readonly minValue?: CphDateTime;
  readonly maxValue?: CphDateTime;
  readonly isDateUnavailable?: (date: CphDateTime, anchorDate: CphDateTime | null) => boolean;
  readonly allowsNonContiguousRanges?: boolean;
  readonly commitBehavior?: "clear" | "reset" | "select";
  readonly isDisabled?: boolean;
  readonly isRequired?: boolean;
  readonly isInvalid?: boolean;
  readonly isReadOnly?: boolean;
  readonly startName?: string;
  readonly endName?: string;
  readonly form?: string;
  readonly id?: string;
  readonly placeholderValue?: CphDateTime;
  readonly shouldForceLeadingZeros?: boolean;
  readonly isOpen?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (isOpen: boolean) => void;
  readonly shouldCloseOnSelect?: boolean;
  readonly placement?: Placement;
  readonly className?: string;
};

export type CphTimeFieldProps = {
  readonly label: string;
  readonly help?: ReactNode;
  readonly marker?: CphFieldMarker;
  readonly errorMessage?: ReactNode;
  readonly value?: CphDateTime | null;
  readonly defaultValue?: CphDateTime | null;
  readonly onChange?: (value: CphDateTime | null) => void;
  readonly onBlur?: (event: FocusEvent<Element>) => void;
  readonly timeZone?: string;
  readonly minValue?: CphDateTime;
  readonly maxValue?: CphDateTime;
  readonly granularity?: "hour" | "minute" | "second";
  readonly hourCycle?: 12 | 24;
  readonly placeholderValue?: CphDateTime;
  readonly shouldForceLeadingZeros?: boolean;
  readonly validate?: CphFieldValidator<CphDateTime>;
  readonly isDisabled?: boolean;
  readonly isRequired?: boolean;
  readonly isInvalid?: boolean;
  readonly isReadOnly?: boolean;
  readonly name?: string;
  readonly form?: string;
  readonly id?: string;
  readonly className?: string;
};
