import { ToggleButton } from "react-aria-components";

import { useCphTheme } from "../../theme/cphContext";
import { CphDensitySelection } from "../DensitySelection/CphDensitySelection";
import { CphIcon } from "../Icon/CphIcon";

export function CphDensityToggle() {
  return <CphDensitySelection label="Display density" />;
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
