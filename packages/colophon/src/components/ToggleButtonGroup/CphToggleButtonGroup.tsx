import { useState, type CSSProperties } from "react";
import { ToggleButton, ToggleButtonGroup, type Selection } from "react-aria-components";

export interface CphToggleButtonOption<T extends string = string> {
  /** Selection value; doubles as the toggle button key. */
  value: T;
  /** Visible label for the button. */
  label: string;
  /** Accessible name for the button; defaults to the label. */
  ariaLabel?: string;
  /** Extra class names for the toggle button. */
  className?: string;
  /** Inline styles for the toggle button. */
  style?: CSSProperties;
  /** Extra data attributes forwarded to the toggle button (e.g. `data-testid`). */
  [key: `data-${string}`]: string | undefined;
}

export interface CphToggleButtonGroupProps<T extends string = string> {
  /** Accessible name for the group. */
  label: string;
  /** Controlled selected value; `null` for none; omit for uncontrolled (uses {@link CphToggleButtonGroupProps.defaultValue}). */
  value?: T | null;
  /** Uncontrolled initial value. */
  defaultValue?: T;
  /** Fired when a value is selected. */
  onChange?: (value: T) => void;
  /** Options to render as toggle buttons (single selection). */
  options: readonly CphToggleButtonOption<T>[];
  /** Group orientation; default `"horizontal"`. */
  orientation?: "horizontal" | "vertical";
  /** Extra class names for the group element. */
  className?: string;
}

/**
 * Shared single-select toggle button group built on react-aria-components'
 * `ToggleButtonGroup`. Single selection renders a radiogroup (`aria-checked`),
 * not `aria-pressed` toggle buttons; arrow keys move focus and Enter/Space
 * activates (RAC roving tabindex). Consumers own the value when controlled
 * (`value` + `onChange`) or seed it when uncontrolled (`defaultValue`).
 */
export function CphToggleButtonGroup<T extends string>({
  label,
  value,
  defaultValue,
  onChange,
  options,
  orientation = "horizontal",
  className,
}: Readonly<CphToggleButtonGroupProps<T>>) {
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<T | undefined>(defaultValue);
  const selectedValue = isControlled ? value : internalValue;

  const handleSelectionChange = (keys: Selection) => {
    const next = [...keys][0] as T | undefined;
    if (next === undefined) return;
    setInternalValue(next);
    // Stryker disable next-line OptionalChaining
    onChange?.(next);
  };

  // Stryker disable next-line ConditionalExpression,LogicalOperator,ArrayDeclaration
  const selectedKeys = selectedValue === null || selectedValue === undefined ? [] : [selectedValue];

  return (
    <ToggleButtonGroup
      aria-label={label}
      orientation={orientation}
      selectionMode="single"
      selectedKeys={selectedKeys}
      onSelectionChange={handleSelectionChange}
      // Stryker disable next-line ConditionalExpression
      {...(className !== undefined ? { className } : {})}
    >
      {options.map((option) => {
        const {
          value: optionValue,
          label: optionLabel,
          ariaLabel,
          className: optionClassName,
          style,
          ...dataAttributes
        } = option;
        return (
          <ToggleButton
            key={optionValue}
            id={optionValue}
            // Stryker disable next-line ConditionalExpression
            {...(ariaLabel !== undefined ? { "aria-label": ariaLabel } : {})}
            // Stryker disable next-line ConditionalExpression
            {...(optionClassName !== undefined ? { className: optionClassName } : {})}
            // Stryker disable next-line ConditionalExpression
            {...(style !== undefined ? { style } : {})}
            {...dataAttributes}
          >
            {optionLabel}
          </ToggleButton>
        );
      })}
    </ToggleButtonGroup>
  );
}
