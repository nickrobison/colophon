import { ToggleButton } from "react-aria-components";

import { useCphDensity, useCphTheme, type CphDensity } from "../../theme/cphContext";
import { CphIcon } from "../Icon/CphIcon";
import {
  CphToggleButtonGroup,
  type CphToggleButtonGroupProps,
} from "../ToggleButtonGroup/CphToggleButtonGroup";

const DENSITIES: { mode: CphDensity; label: string; aria: string }[] = [
  { mode: "comfortable", label: "R", aria: "Relaxed density" },
  { mode: "compact", label: "C", aria: "Compact density" },
  { mode: "dense", label: "D", aria: "Dense density" },
];

export function CphDensityToggle() {
  const { density, setDensity } = useCphDensity();
  const groupProps: CphToggleButtonGroupProps<CphDensity> = {
    label: "Display density",
    value: density,
    onChange: setDensity,
    className: "cph-density",
    options: DENSITIES.map(({ mode, label, aria }) => ({
      value: mode,
      label,
      ariaLabel: aria,
      className: "cph-density__btn",
    })),
  };
  return <CphToggleButtonGroup {...groupProps} />;
}

export function CphThemeToggle() {
  const { theme, setTheme } = useCphTheme();
  return (
    <ToggleButton
      aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
      className="cph-theme-toggle"
      isSelected={theme === "dark"}
      onChange={(selected) => setTheme(selected ? "dark" : "light")}
    >
      <CphIcon name={theme === "light" ? "moon" : "sun"} size={16} />
    </ToggleButton>
  );
}
