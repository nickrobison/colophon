import { useId, useState } from "react";
import { ToggleButton } from "react-aria-components";

import { composeClassName } from "../../utils/composeClassName";

/** One entry in a chart legend. */
export interface CphLegendSeries {
  /** Stable series key, e.g. "sources". */
  readonly key: string;
  /** Human-readable series label. */
  readonly label: string;
  /** Series color used as the swatch background. */
  readonly color: string;
  /** Whether the series starts visible. Defaults to true. */
  readonly visible?: boolean;
}

/** Props for {@link CphChartLegend}. */
export interface CphChartLegendProps {
  /** Entries, one per series. */
  readonly series: readonly CphLegendSeries[];
  /** Called when a legend entry is toggled, with the next visibility. */
  readonly onToggle?: (key: string, visible: boolean) => void;
  /** Optional class name for the outer element. */
  readonly className?: string;
}

/**
 * Horizontal legend rendered above a chart.
 *
 * Each entry is a react-aria-components `ToggleButton`: controlled through
 * local state (with `onToggle` for the parent to adopt the value), keyed by
 * `aria-pressed` so screen readers announce on/off state. Hidden entries keep
 * their label and render a hollow swatch, so a series the user hides stays
 * discoverable.
 *
 * The surrounding chart scales over `--cph-motion-md`; this component never
 * animates on its own.
 *
 * Visibility is seeded from the `series` prop at mount and then adopted
 * locally, so a parent that reshapes the series list at runtime should drive
 * visibility back through `onToggle` to stay authoritative.
 */
export function CphChartLegend({ series, onToggle, className }: CphChartLegendProps) {
  const groupName = useId();
  const [visible, setVisible] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(series.map((entry) => [entry.key, entry.visible !== false])),
  );

  const classes = composeClassName("cph-chart-legend", className);

  return (
    <fieldset className={classes} aria-label="Chart series">
      {series.map((entry) => (
        <ToggleButton
          key={entry.key}
          id={`${groupName}-${entry.key}`}
          className="cph-chart-legend__entry"
          isSelected={visible[entry.key] !== false}
          onPress={() => {
            const next = visible[entry.key] !== true;
            setVisible((current) => ({ ...current, [entry.key]: next }));
            onToggle?.(entry.key, next);
          }}
        >
          <span
            aria-hidden="true"
            className={`cph-chart-legend__swatch${
              visible[entry.key] === false ? " cph-chart-legend__swatch--hollow" : ""
            }`}
            style={{ background: entry.color }}
          />
          <span className="cph-chart-legend__label">{entry.label}</span>
        </ToggleButton>
      ))}
    </fieldset>
  );
}
