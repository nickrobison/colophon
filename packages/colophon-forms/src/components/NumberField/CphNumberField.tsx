import { Minus, Plus, TriangleAlert } from "lucide-react";
import type { ReactElement } from "react";
import {
  Button,
  FieldError,
  Group,
  Input,
  Label,
  NumberField,
  Text,
  type NumberFieldProps,
  type NumberFieldRenderProps,
} from "react-aria-components";

import { composeClassName } from "../../utils/composeClassName";

export interface CphNumberFieldProps extends Omit<
  NumberFieldProps,
  "children" | "className" | "id" | "label" | "description" | "errorMessage" | "validationBehavior"
> {
  id?: string;
  label?: string;
  help?: string;
  errorMessage?: string;
  min?: number;
  max?: number;
  step?: number;
  steppers?: boolean;
  className?: string;
}

export function CphNumberField(props: Readonly<CphNumberFieldProps>): ReactElement {
  const { label, help, errorMessage, min, max, steppers = false, className, ...rest } = props;

  return (
    <NumberField
      {...rest}
      {...(min !== undefined ? { minValue: min } : {})}
      {...(max !== undefined ? { maxValue: max } : {})}
      validationBehavior="aria"
      {...(steppers ? { incrementAriaLabel: "Increase", decrementAriaLabel: "Decrease" } : {})}
      className={composeClassName<NumberFieldRenderProps>("cph-number-field", className)}
    >
      {label && (
        <div className="cph-field__label-line">
          <Label className="cph-field__label">{label}</Label>
        </div>
      )}
      {help && (
        <Text slot="description" className="cph-field__help">
          {help}
        </Text>
      )}
      <Group className="cph-number-field__controls">
        <Input type="number" className="cph-field__control" />
        {steppers && (
          <>
            <Button slot="increment" className="cph-number-field__step-button">
              <Plus size={14} aria-hidden="true" />
            </Button>
            <Button slot="decrement" className="cph-number-field__step-button">
              <Minus size={14} aria-hidden="true" />
            </Button>
          </>
        )}
      </Group>
      <FieldError className="cph-field__error">
        {({ validationErrors }) => (
          <span role="alert">
            <TriangleAlert size={14} aria-hidden="true" />{" "}
            {validationErrors[0] ?? errorMessage ?? "Enter a valid number."}
          </span>
        )}
      </FieldError>
    </NumberField>
  );
}
