import { TriangleAlert } from "lucide-react";
import { useId, type ReactElement, type ReactNode } from "react";
import {
  CheckboxButton,
  CheckboxField,
  Text,
  type CheckboxButtonRenderProps,
  type CheckboxFieldProps,
} from "react-aria-components";

import { composeClassName } from "../../utils/composeClassName";

export interface CphCheckboxProps extends Omit<CheckboxFieldProps, "children"> {
  label: string;
  /**
   * Supporting copy rendered beneath the label. It is clickable like the
   * label and announced as part of the checkbox description, not its name.
   */
  description?: ReactNode;
  /** Short hint rendered below the control and merged into its description. */
  help?: string;
  errorMessage?: ReactNode;
}

export function CphCheckbox(props: Readonly<CphCheckboxProps>): ReactElement {
  const { label, description, help, errorMessage, className, ...rest } = props;
  // CheckboxField wires help and error through aria-describedby with stable
  // IDs. They are merged with any caller-supplied value rather than replacing
  // it, and the error is omitted from the description while React Aria is
  // already announcing it via role="alert".
  const labelId = useId();
  const descriptionId = useId();
  const helpId = useId();
  const errorId = useId();
  const describedBy =
    [
      typeof rest["aria-describedby"] === "string" ? rest["aria-describedby"] : null,
      description !== undefined ? descriptionId : null,
      help ? helpId : null,
      errorMessage ? errorId : null,
    ]
      .filter(Boolean)
      .join(" ") || undefined;
  // Explicitly name the control from the label span so the description inside
  // the label element does not leak into the accessible name. Caller-supplied
  // aria-label / aria-labelledby take precedence.
  const labelledBy =
    rest["aria-label"] === undefined && rest["aria-labelledby"] === undefined ? labelId : undefined;

  return (
    <div>
      <CheckboxField
        {...rest}
        {...(errorMessage === undefined ? {} : { isInvalid: true })}
        {...(describedBy === undefined ? {} : { "aria-describedby": describedBy })}
        {...(labelledBy === undefined ? {} : { "aria-labelledby": labelledBy })}
      >
        <CheckboxButton
          className={composeClassName<CheckboxButtonRenderProps>(
            "cph-choice cph-choice--checkbox",
            className,
          )}
        >
          {({ isSelected }) => (
            <span
              className={`cph-choice__input-wrap${
                description === undefined ? "" : " cph-choice__input-wrap--with-description"
              }`}
            >
              <span
                className={`cph-choice__mark cph-choice__mark--checkbox${
                  isSelected ? " cph-choice__mark--selected" : ""
                }`}
                aria-hidden="true"
              />
              <span className="cph-choice__copy">
                <span id={labelId} className="cph-choice__label">
                  {label}
                </span>
                {description !== undefined && (
                  <span id={descriptionId} className="cph-choice__description">
                    {description}
                  </span>
                )}
              </span>
            </span>
          )}
        </CheckboxButton>
      </CheckboxField>
      {help && (
        <Text id={helpId} className="cph-field__help">
          {help}
        </Text>
      )}
      {errorMessage && (
        <Text id={errorId} className="cph-field__error" role="alert">
          <TriangleAlert size={14} aria-hidden="true" /> {errorMessage}
        </Text>
      )}
    </div>
  );
}
