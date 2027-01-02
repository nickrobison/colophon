import type { ReactElement, ReactNode } from "react";
import { CheckboxButton, CheckboxField } from "react-aria-components";

export function ClockOption(
  props: Readonly<{
    readonly checked: boolean;
    readonly disabled?: boolean;
    readonly label: ReactNode;
    readonly onChange: (checked: boolean) => void;
  }>,
): ReactElement {
  const { checked, disabled, label, onChange } = props;
  return (
    <CheckboxField
      isSelected={checked}
      onChange={onChange}
      {...(disabled !== undefined ? { isDisabled: disabled } : {})}
      className="cph-clock-option-field"
    >
      <CheckboxButton className="cph-clock-option">
        <span className="cph-clock-option__box" aria-hidden="true" />
        <span className="cph-clock-option__label">{label}</span>
      </CheckboxButton>
    </CheckboxField>
  );
}
