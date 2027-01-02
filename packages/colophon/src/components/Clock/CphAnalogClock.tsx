import { useState, type ReactElement } from "react";
import { Checkbox, useLocale } from "react-aria-components";

import { clockAngles, formatClockTime, toIsoDateTime, useCphNow } from "../../datetime";
import type { CphDateTime } from "../../datetime/types";
import type { UseCphNowOptions } from "../../datetime/useCphNow";

const ANALOG_CLOCK_TICKS = Array.from({ length: 60 }, (_, index) => ({
  angle: index * 6,
  major: index % 5 === 0,
}));

const ANALOG_CLOCK_CARDINALS = [
  { x: 90, y: 34, label: "12" },
  { x: 150, y: 94, label: "3" },
  { x: 90, y: 154, label: "6" },
  { x: 30, y: 94, label: "9" },
];

export interface CphAnalogClockProps {
  readonly value?: CphDateTime;
  readonly isLive?: boolean;
  readonly defaultIsLive?: boolean;
  readonly onLiveChange?: (isLive: boolean) => void;
  readonly showSeconds?: boolean;
  readonly defaultShowSeconds?: boolean;
  readonly onShowSecondsChange?: (showSeconds: boolean) => void;
  readonly showControls?: boolean;
  readonly isDisabled?: boolean;
  readonly timeZone?: string;
  readonly secondsLabel?: string;
  readonly liveLabel?: string;
  readonly clockLabel?: string;
  readonly className?: string;
}

function useDisplayOption<T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): readonly [T, (next: T) => void] {
  const isControlled = value !== undefined;
  const [internal, setInternal] = useState<T>(defaultValue);
  const current = isControlled ? (value as T) : internal;
  return [
    current,
    (next: T) => {
      if (!isControlled) {
        setInternal(next);
      }
      onChange?.(next);
    },
  ];
}

export function CphAnalogClock(props: Readonly<CphAnalogClockProps>): ReactElement {
  const {
    value,
    isLive: controlledIsLive,
    defaultIsLive = true,
    onLiveChange,
    showSeconds: controlledShowSeconds,
    defaultShowSeconds = true,
    onShowSecondsChange,
    showControls = true,
    isDisabled = false,
    timeZone,
    secondsLabel = "Second hand",
    liveLabel = "Live updates",
    clockLabel = "Analog clock",
    className = "",
  } = props;

  const [showSeconds, setShowSeconds] = useDisplayOption(
    controlledShowSeconds,
    defaultShowSeconds,
    onShowSecondsChange,
  );
  const [isLive, setIsLive] = useDisplayOption(controlledIsLive, defaultIsLive, onLiveChange);
  const liveMode = value === undefined ? isLive : false;
  const displayTime = useCphNow({
    ...(value !== undefined ? { value } : {}),
    isLive: liveMode,
    showSeconds,
    ...(timeZone !== undefined ? { timeZone } : {}),
  } as UseCphNowOptions);
  const angles = clockAngles(displayTime);

  return (
    <div className={`cph-analog-clock ${className}`.trim()}>
      <div className="cph-analog-clock__display">
        <svg
          className="cph-analog-clock__face"
          viewBox="0 0 180 180"
          aria-hidden="true"
          focusable="false"
        >
          <circle className="cph-analog-clock__ring" cx="90" cy="90" r="86" />
          {ANALOG_CLOCK_TICKS.map((tick) => (
            <line
              key={tick.angle}
              className={
                tick.major
                  ? "cph-analog-clock__tick cph-analog-clock__tick--major"
                  : "cph-analog-clock__tick"
              }
              x1="90"
              x2="90"
              y1="10"
              y2={tick.major ? "17" : "13"}
              transform={`rotate(${tick.angle} 90 90)`}
            />
          ))}
          {ANALOG_CLOCK_CARDINALS.map((cardinal) => (
            <text
              key={cardinal.label}
              className="cph-analog-clock__numeral"
              x={cardinal.x}
              y={cardinal.y}
              textAnchor="middle"
            >
              {cardinal.label}
            </text>
          ))}
          <line
            className="cph-analog-clock__hand cph-analog-clock__hand--hour"
            x1="90"
            x2="90"
            y1="90"
            y2="53"
            transform={`rotate(${angles.hourAngle} 90 90)`}
          />
          <line
            className="cph-analog-clock__hand cph-analog-clock__hand--minute"
            x1="90"
            x2="90"
            y1="90"
            y2="36"
            transform={`rotate(${angles.minuteAngle} 90 90)`}
          />
          {showSeconds ? (
            <line
              className="cph-analog-clock__hand cph-analog-clock__hand--second"
              x1="90"
              x2="90"
              y1="102"
              y2="20"
              transform={`rotate(${angles.secondAngle} 90 90)`}
            />
          ) : null}
          <circle
            className={
              showSeconds
                ? "cph-analog-clock__hub cph-analog-clock__hub--second"
                : "cph-analog-clock__hub"
            }
            cx="90"
            cy="90"
            r="4"
          />
        </svg>
        <time className="cph-analog-clock__caption" dateTime={toIsoDateTime(displayTime)}>
          {
            formatClockTime(displayTime, {
              locale: useLocale().locale,
              hourCycle: 24,
              showSeconds,
            }).timeText
          }
        </time>
      </div>
      {showControls ? (
        <fieldset className="cph-analog-clock__options">
          <legend className="cph-sr-only">{clockLabel} options</legend>
          <Checkbox
            isSelected={showSeconds}
            onChange={setShowSeconds}
            isDisabled={isDisabled}
            className="cph-analog-clock__option"
          >
            <span className="cph-analog-clock__option-box" aria-hidden="true" />
            <span className="cph-analog-clock__option-label">{secondsLabel}</span>
          </Checkbox>
          {value === undefined ? (
            <Checkbox
              isSelected={isLive}
              onChange={setIsLive}
              isDisabled={isDisabled}
              className="cph-analog-clock__option"
            >
              <span className="cph-analog-clock__option-box" aria-hidden="true" />
              <span className="cph-analog-clock__option-label">{liveLabel}</span>
            </Checkbox>
          ) : null}
        </fieldset>
      ) : null}
    </div>
  );
}
