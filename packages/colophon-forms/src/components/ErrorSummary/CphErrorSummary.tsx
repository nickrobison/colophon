import { TriangleAlert } from "lucide-react";
import { useId, type ReactElement, type Ref } from "react";

export interface CphErrorSummaryEntry {
  /** DOM id of the field wrapper to jump to, e.g. "title-field". */
  fieldId: string;
  message: string;
}

export interface CphErrorSummaryProps {
  errors: readonly CphErrorSummaryEntry[];
  /** Optional ref to the focusable summary heading (used by CphForm on failed submit). */
  headingRef?: Ref<HTMLHeadingElement>;
  className?: string;
}

export function CphErrorSummary(props: Readonly<CphErrorSummaryProps>): ReactElement | null {
  const { errors, headingRef, className = "" } = props;
  // A hard-coded ID collides when two summaries share a page: both
  // `aria-labelledby` references then resolve to the first heading and the
  // second announces the wrong count. `useId` must run before the early return
  // so hook order stays stable as the summary goes from empty to populated.
  const headingId = useId();
  if (errors.length === 0) return null;

  return (
    <section aria-labelledby={headingId} className={`cph-error-summary ${className}`} role="alert">
      <TriangleAlert size={20} aria-hidden="true" />
      <div>
        <h3 ref={headingRef} id={headingId} tabIndex={-1}>
          {errors.length === 1
            ? "1 field needs attention"
            : `${errors.length} fields need attention`}
        </h3>
        <ul className="cph-error-summary__list">
          {errors.map((entry) => (
            <li key={entry.fieldId}>
              <a href={`#${entry.fieldId}`}>{entry.message}</a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
