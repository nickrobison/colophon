import { composeClassName } from "@nickrobison/colophon";
import { TriangleAlert } from "lucide-react";
import type { ReactElement } from "react";
import {
  FieldError,
  Input,
  Label,
  Text,
  TextField,
  type TextFieldProps,
  type TextFieldRenderProps,
} from "react-aria-components";

export type CphFieldMarker = "required" | "optional";

export interface CphFieldProps extends Omit<TextFieldProps, "children"> {
  label: string;
  help?: string;
  marker?: CphFieldMarker;
  placeholder?: string;
  /** Class name merged onto the underlying input control. */
  inputClassName?: string;
}

export function CphField(props: Readonly<CphFieldProps>): ReactElement {
  const { label, help, marker, placeholder, className, inputClassName, ...rest } = props;

  return (
    <TextField
      {...rest}
      validationBehavior="aria"
      className={composeClassName<TextFieldRenderProps>("cph-field", className)}
    >
      <div className="cph-field__label-line">
        <Label className="cph-field__label">{label}</Label>
        {marker && (
          <span className="cph-field__marker">
            {marker === "required" ? "Required" : "Optional"}
          </span>
        )}
      </div>
      {help && (
        <Text slot="description" className="cph-field__help">
          {help}
        </Text>
      )}
      <Input
        className={composeClassName("cph-field__control", inputClassName)}
        {...(placeholder === undefined ? {} : { placeholder })}
      />
      <FieldError className="cph-field__error">
        {({ validationErrors }) => (
          <span role="alert">
            <TriangleAlert size={14} aria-hidden="true" />{" "}
            {validationErrors[0] ?? "Enter a valid value."}
          </span>
        )}
      </FieldError>
    </TextField>
  );
}
