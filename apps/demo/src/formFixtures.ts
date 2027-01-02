import { compareCalendarDates } from "@nickrobison/colophon";
import type { CphDateValue, CphRadioOption, CphSelectOption } from "@nickrobison/colophon-forms";

export interface Preferences {
  readonly keyword: string;
  readonly owner: string;
}

export const preferences: Preferences = { keyword: "Knowledge transfer", owner: "ada" };

export const ownerOptions: readonly CphSelectOption[] = [
  { value: "ada", label: "Ada Mercer" },
  { value: "jon", label: "Jon Bell" },
  { value: "mira", label: "Mira Chen" },
];

export interface InquiryValues {
  readonly title: string;
  readonly email: string;
  readonly start: CphDateValue;
  readonly end: CphDateValue;
  readonly scope: string;
  readonly abstract: string;
  readonly visibility: string;
  readonly citations: boolean;
  readonly archive: boolean;
}

export const inquiryDefaults: InquiryValues = {
  title: "",
  email: "ada@kepler.systems",
  start: null,
  end: null,
  scope: "working",
  abstract: "",
  visibility: "team",
  citations: true,
  archive: false,
};

export const scopeOptions: readonly CphSelectOption[] = [
  { value: "working", label: "Working inquiry" },
  { value: "formal", label: "Formal research programme" },
  { value: "review", label: "Literature review" },
];

export const visibilityOptions: readonly CphRadioOption[] = [
  {
    value: "team",
    label: "Research team",
    description: "Anyone in Kepler may find and contribute.",
  },
  {
    value: "private",
    label: "Private draft",
    description: "Visible only to you until it is shared.",
  },
];

export const inquirySteps = [{ label: "Origin" }, { label: "Details" }, { label: "Review" }];

/** Whether both dates are present and the end falls before the start. */
export function isEndBeforeStart(start: CphDateValue, end: CphDateValue): boolean {
  if (start === null || end === null) return false;
  return compareCalendarDates(end, start) < 0;
}
