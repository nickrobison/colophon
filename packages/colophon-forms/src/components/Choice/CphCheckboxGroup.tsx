import { composeClassName } from "@nickrobison/colophon";
import { TriangleAlert } from "lucide-react";
import { type ReactElement, type ReactNode } from "react";
import {
  CheckboxGroup,
  FieldError,
  Label,
  Text,
  type CheckboxGroupProps,
} from "react-aria-components";

export interface CphCheckboxGroupProps extends Omit<CheckboxGroupProps, "className"> {
  /** Group legend rendered as the group's label. */
  legend: string;
  /**
   * Optional group help text. Rendered through the group's single
   * description slot, so it is announced as the group's description
   * (aria-describedby) and is not part of any checkbox's accessible name.
   * Use a checkbox's own `description` for per-checkbox copy; only one
   * group description is registered.
   */
  help?: ReactNode;
  /** Optional error text; announced as an alert and described by the group. */
  errorMessage?: ReactNode;
  /**
   * Fallback alert text when the group is invalid without an `errorMessage`
   * or a validation error. Defaults to "Choose an option.".
   */
  errorFallbackLabel?: string;
  children: ReactNode;
  className?: string;
}

/** Grouped checkboxes with a group label, optional help, and optional error. */
export function CphCheckboxGroup({
  legend,
  help,
  errorMessage,
  errorFallbackLabel = "Choose an option.",
  children,
  className = "",
  ...rest
}: Readonly<CphCheckboxGroupProps>): ReactElement {
  return (
    <div className={composeClassName("cph-choice-group", className)}>
      <CheckboxGroup {...rest} {...(errorMessage === undefined ? {} : { isInvalid: true })}>
        <Label className="cph-choice-group__legend">{legend}</Label>
        {help !== undefined && (
          <Text slot="description" className="cph-field__help">
            {help}
          </Text>
        )}
        {children}
        {/* FieldError registers on the group's aria-describedby, but renders
            only while React Aria considers the group invalid, so a supplied
            errorMessage has to imply isInvalid. Only one slot="description"
            is registered — a second one is silently dropped. */}
        <FieldError className="cph-field__error">
          {({ validationErrors }) => (
            <span role="alert">
              <TriangleAlert size={14} aria-hidden="true" />{" "}
              {errorMessage ?? validationErrors[0] ?? errorFallbackLabel}
            </span>
          )}
        </FieldError>
      </CheckboxGroup>
    </div>
  );
}
