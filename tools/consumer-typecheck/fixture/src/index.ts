import {
  CphCalendar,
  CphRangeCalendar,
  coreDomain,
  dateTimeFromObject,
  type CphDateTime,
  type CphDateRange,
} from "@nickrobison/colophon";
import { CphConfigProvider, useCphConfig } from "@nickrobison/colophon-config";
import {
  CphDateField,
  CphDatePicker,
  CphDateRangePicker,
  CphDateTimeSection,
  CphForm,
  CphTimeField,
  formsDomain,
} from "@nickrobison/colophon-forms";
import { CphToaster, DEFAULT_TOAST_DURATION, notify } from "@nickrobison/colophon-notifications";
import { CphPdfViewer, pdfDomain } from "@nickrobison/colophon-pdf";
import { tableDomain } from "@nickrobison/colophon-table";
import type { ComponentProps } from "react";

// Importing every public package in one program exercises cross-package
// registry augmentation merging, like the intended consumer usage.
const typedDate: CphDateTime = dateTimeFromObject({ year: 2026, month: 5, day: 10 });
const typedRange: CphDateRange = { start: typedDate, end: typedDate };
const dateRangePickerProps: ComponentProps<typeof CphDateRangePicker> = {
  label: "Range",
  startName: "start",
  endName: "end",
};
const timeFieldProps: ComponentProps<typeof CphTimeField> = {
  label: "Time",
  granularity: "second",
  hourCycle: 24,
};

export const checkedProps = {
  dateRangePickerProps,
  timeFieldProps,
  typedRange,
};
notify.info("Consumer typecheck", { duration: DEFAULT_TOAST_DURATION });

export const registeredDomains = { coreDomain, formsDomain, pdfDomain, tableDomain };

export const publicApi = {
  CphCalendar,
  CphConfigProvider,
  CphDateField,
  CphDatePicker,
  CphDateRangePicker,
  CphDateTimeSection,
  CphForm,
  CphPdfViewer,
  CphRangeCalendar,
  CphTimeField,
  CphToaster,
  useCphConfig,
};
