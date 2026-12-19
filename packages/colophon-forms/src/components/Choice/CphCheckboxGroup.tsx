import { composeClassName } from "@nickrobison/colophon";
import { TriangleAlert } from "lucide-react";
import { useId, type ReactElement, type ReactNode } from "react";
import { Text } from "react-aria-components";

export interface CphCheckboxGroupProps {
  /** Group legend rendered as the fieldset legend. */
  legend: string;
  /** Optional help text shown under the legend. */
  help?: ReactNode;
  /** Optional error text; announced as an alert and described by the group. */
  errorMessage?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** Grouped checkboxes with a fieldset legend, optional help, and optional error. */
export function CphCheckboxGroup({
  legend,
  help,
  errorMessage,
  children,
  className = "",
}: Readonly<CphCheckboxGroupProps>): ReactElement {
  const helpId = useId();
  const errorId = useId();
  const describedBy = [help ? helpId : null, errorMessage ? errorId : null]
    .filter(Boolean)
    .join(" ");

  return (
    <fieldset
      className={composeClassName("cph-choice-group", className)}
      {...(describedBy === "" ? {} : { "aria-describedby": describedBy })}
    >
      <legend className="cph-choice-group__legend">{legend}</legend>
      {help !== undefined && (
        <Text id={helpId} className="cph-field__help">
          {help}
        </Text>
      )}
      {children}
      {errorMessage !== undefined && (
        <Text id={errorId} className="cph-field__error" role="alert">
          <TriangleAlert size={14} aria-hidden="true" /> {errorMessage}
        </Text>
      )}
    </fieldset>
  );
}
