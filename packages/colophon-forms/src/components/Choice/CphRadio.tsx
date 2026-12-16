import { TriangleAlert } from "lucide-react";
import type { ReactElement, ReactNode } from "react";
import {
  FieldError,
  Label,
  RadioButton,
  RadioField,
  RadioGroup,
  Text,
  type RadioGroupProps,
} from "react-aria-components";

export interface CphRadioOption {
  value: string;
  label: string;
  description?: string;
}

export interface CphRadioProps extends Omit<RadioGroupProps, "children"> {
  legend: string;
  help?: string;
  options: readonly CphRadioOption[];
  errorMessage?: ReactNode;
}

export function CphRadio(props: Readonly<CphRadioProps>): ReactElement {
  const { legend, help, options, errorMessage, className, ...rest } = props;
  return (
    <div className="cph-choice-group">
      <RadioGroup
        {...rest}
        {...(className ? { className } : {})}
        {...(errorMessage === undefined ? {} : { isInvalid: true })}
      >
        <Label className="cph-choice-group__legend">{legend}</Label>
        {help && (
          <Text slot="description" className="cph-field__help">
            {help}
          </Text>
        )}
        {options.map((option) => (
          <RadioField key={option.value} value={option.value}>
            <RadioButton className="cph-choice">
              {({ isSelected }) => (
                <>
                  <span
                    className={`cph-choice__mark cph-choice__mark--radio${
                      isSelected ? " cph-choice__mark--selected" : ""
                    }`}
                    aria-hidden="true"
                  />
                  <span className="cph-choice__label">{option.label}</span>
                  {option.description && (
                    <span className="cph-choice__description">{option.description}</span>
                  )}
                </>
              )}
            </RadioButton>
          </RadioField>
        ))}
        {/* FieldError registers on the group's aria-describedby, but renders
            only while React Aria considers the group invalid, so a supplied
            errorMessage has to imply isInvalid. Only one slot="description"
            is registered — a second one is silently dropped. */}
        <FieldError className="cph-field__error">
          {({ validationErrors }) => (
            <span role="alert">
              <TriangleAlert size={14} aria-hidden="true" />{" "}
              {errorMessage ?? validationErrors[0] ?? "Choose an option."}
            </span>
          )}
        </FieldError>
      </RadioGroup>
    </div>
  );
}
