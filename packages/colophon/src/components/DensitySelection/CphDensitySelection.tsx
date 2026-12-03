import { useCphDensity, type CphDensity } from "../../theme/cphContext";
import {
  CphToggleButtonGroup,
  type CphToggleButtonGroupProps,
  type CphToggleButtonOption,
} from "../ToggleButtonGroup/CphToggleButtonGroup";

const DENSITY_OPTIONS: readonly CphToggleButtonOption<CphDensity>[] = [
  { value: "comfortable", label: "R", ariaLabel: "Relaxed density", className: "cph-density__btn" },
  { value: "compact", label: "C", ariaLabel: "Compact density", className: "cph-density__btn" },
  { value: "dense", label: "D", ariaLabel: "Dense density", className: "cph-density__btn" },
];

export interface CphDensitySelectionProps {
  /** Controlled current density; omit for uncontrolled (uses CphProvider context). */
  density?: CphDensity | undefined;
  /** Controlled: fired when the user changes the density. */
  onDensityChange?: (density: CphDensity) => void;
  /** Accessible name for the group; default `"Density"`. */
  label?: string;
  /** Extra class names for the group; merged with the base `cph-density` class. */
  className?: string | undefined;
}

/**
 * Concrete comfortable/compact/dense control. Renders the shared
 * {@link CphToggleButtonGroup} with the design-system density presets and
 * writes the choice through the provider (`data-density`), which colophon's
 * tokens respond to.
 */
export function CphDensitySelection({
  density,
  onDensityChange,
  label = "Density",
  className,
}: Readonly<CphDensitySelectionProps>) {
  const { density: contextDensity, setDensity } = useCphDensity();
  const isControlled = density !== undefined;
  const selectedValue = isControlled ? density : contextDensity;

  const handleChange = (next: CphDensity) => {
    if (!isControlled) setDensity(next);
    onDensityChange?.(next);
  };

  const groupClassName = ["cph-density", className].filter(Boolean).join(" ");

  const groupProps: CphToggleButtonGroupProps<CphDensity> = {
    label,
    value: selectedValue,
    onChange: handleChange,
    options: DENSITY_OPTIONS,
    className: groupClassName,
  };

  return <CphToggleButtonGroup {...groupProps} />;
}
