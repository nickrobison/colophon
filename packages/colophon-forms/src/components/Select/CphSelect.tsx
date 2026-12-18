import { ChevronDown, TriangleAlert } from "lucide-react";
import type { ReactElement, ReactNode } from "react";
import {
  Button,
  FieldError,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
  Select,
  SelectValue,
  Text,
  type SelectProps,
  type SelectRenderProps,
} from "react-aria-components";

import { composeClassName } from "../../utils/composeClassName";
import type { CphFieldMarker } from "../Field/CphField";

export interface CphSelectOption {
  value: string;
  label: string;
}

export interface CphSelectProps extends Omit<SelectProps, "children" | "items"> {
  label: string;
  help?: ReactNode;
  marker?: CphFieldMarker;
  options: readonly CphSelectOption[];
  placeholder?: string;
  variant?: "full" | "compact";
}

export function CphSelect(props: Readonly<CphSelectProps>): ReactElement {
  const { label, help, marker, options, placeholder, variant = "full", className, ...rest } = props;
  const isCompact = variant === "compact";
  const popoverClassName = isCompact ? "cph-menu__popover cph-menu--compact" : "cph-menu__popover";
  return (
    <Select
      {...rest}
      {...(placeholder ? { placeholder } : {})}
      validationBehavior="aria"
      className={composeClassName<SelectRenderProps>(
        isCompact ? "cph-field cph-field--compact" : "cph-field",
        className,
      )}
    >
      {isCompact ? (
        <Label className="cph-field__label cph-sr-only">{label}</Label>
      ) : (
        <div className="cph-field__label-line">
          <Label className="cph-field__label">{label}</Label>
          {marker && (
            <span className="cph-field__marker">
              {marker === "required" ? "Required" : "Optional"}
            </span>
          )}
        </div>
      )}
      {help && (
        <Text slot="description" className="cph-field__help">
          {help}
        </Text>
      )}
      <Button className="cph-field__control cph-field__select-trigger">
        <SelectValue />
        <ChevronDown className="cph-field__select-icon" aria-hidden="true" size={16} />
      </Button>
      <FieldError className="cph-field__error">
        {({ validationErrors }) => (
          <span role="alert">
            <TriangleAlert size={14} aria-hidden="true" />{" "}
            {validationErrors[0] ?? "Choose an option."}
          </span>
        )}
      </FieldError>
      <Popover className={popoverClassName}>
        <ListBox className="cph-menu">
          {options.map((option) => (
            <ListBoxItem
              key={option.value}
              id={option.value}
              textValue={option.label}
              className="cph-menu__item"
            >
              {option.label}
            </ListBoxItem>
          ))}
        </ListBox>
      </Popover>
    </Select>
  );
}
