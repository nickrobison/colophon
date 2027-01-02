import type { DateTime, Duration, Interval } from "luxon";

export type CphDateTime = DateTime<true>;
export type CphDuration = Duration<true>;
export type CphInterval = Interval<true>;

export type CphParseError =
  | "invalid-date"
  | "invalid-duration"
  | "invalid-zone"
  | "non-finite"
  | "inverted-range";

export type CphParseResult<T> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: CphParseError };

export interface CphDateRange {
  readonly start: CphDateTime;
  readonly end: CphDateTime;
}
