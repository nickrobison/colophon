import { CphDensitySelection, CphIcon } from "@nickrobison/colophon";
import { useCphConfigDomain, useCphPreferences } from "@nickrobison/colophon-config";
import { ToggleButton } from "react-aria-components";

function ThemeControl() {
  const { theme } = useCphConfigDomain("core");
  const { setPreference } = useCphPreferences();
  return (
    <ToggleButton
      aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
      className="cph-theme-toggle"
      isSelected={theme === "dark"}
      onChange={(selected) => setPreference("core", { theme: selected ? "dark" : "light" })}
    >
      <CphIcon name={theme === "light" ? "moon" : "sun"} size={16} />
    </ToggleButton>
  );
}

export function DisplayDensityControl() {
  return <CphDensitySelection label="Display density" />;
}

export function DisplayThemeControl() {
  return <ThemeControl />;
}
