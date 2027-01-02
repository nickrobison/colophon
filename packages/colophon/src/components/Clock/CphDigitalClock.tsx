import { ChevronDown } from "lucide-react";
import { useState, type ReactElement } from "react";
import {
  Button,
  Checkbox,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
  Select,
  SelectValue,
  useLocale,
} from "react-aria-components";

import { formatClockTime, formatFullDate, toIsoDateTime, useCphNow } from "../../datetime";
import type { CphDateTime } from "../../datetime/types";
import type { UseCphNowOptions } from "../../datetime/useCphNow";

export interface CphDigitalClockProps {
  readonly value?: CphDateTime;
  readonly isLive?: boolean;
  readonly defaultIsLive?: boolean;
  readonly onLiveChange?: (isLive: boolean) => void;
  readonly showSeconds?: boolean;
  readonly defaultShowSeconds?: boolean;
  readonly onShowSecondsChange?: (showSeconds: boolean) => void;
  readonly hourCycle?: 12 | 24;
  readonly defaultHourCycle?: 12 | 24;
  readonly onHourCycleChange?: (hourCycle: 12 | 24) => void;
  readonly showControls?: boolean;
  readonly isDisabled?: boolean;
  readonly timeZone?: string;
  readonly secondsLabel?: string;
  readonly liveLabel?: string;
  readonly hourCycleLabel?: string;
  readonly twelveHourLabel?: string;
  readonly twentyFourHourLabel?: string;
  readonly localTimeLabel?: string;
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

export function CphDigitalClock(props: Readonly<CphDigitalClockProps>): ReactElement {
  const {
    value,
    isLive: controlledIsLive,
    defaultIsLive = true,
    onLiveChange,
    showSeconds: controlledShowSeconds,
    defaultShowSeconds = false,
    onShowSecondsChange,
    hourCycle: controlledHourCycle,
    defaultHourCycle = 24,
    onHourCycleChange,
    showControls = true,
    isDisabled = false,
    timeZone,
    secondsLabel = "Show seconds",
    liveLabel = "Live updates",
    hourCycleLabel = "Time format",
    twelveHourLabel = "12-hour",
    twentyFourHourLabel = "24-hour",
    localTimeLabel = "Local time",
    className = "",
  } = props;

  const [showSeconds, setShowSeconds] = useDisplayOption(
    controlledShowSeconds,
    defaultShowSeconds,
    onShowSecondsChange,
  );
  const [isLive, setIsLive] = useDisplayOption(controlledIsLive, defaultIsLive, onLiveChange);
  const [hourCycle, setHourCycle] = useDisplayOption(
    controlledHourCycle,
    defaultHourCycle,
    onHourCycleChange,
  );
  const liveMode = value === undefined ? isLive : false;
  const displayTime = useCphNow({
    ...(value !== undefined ? { value } : {}),
    isLive: liveMode,
    showSeconds,
    ...(timeZone !== undefined ? { timeZone } : {}),
  } as UseCphNowOptions);
  const locale = useLocale().locale;
  const readout = formatClockTime(displayTime, {
    locale,
    hourCycle,
    showSeconds,
  });
  const hourCycleOptions = [
    { id: 12 as const, label: twelveHourLabel },
    { id: 24 as const, label: twentyFourHourLabel },
  ];

  return (
    <div className={`cph-digital-clock ${className}`.trim()}>
      <div className="cph-digital-clock__display">
        <span className="cph-digital-clock__eyebrow">
          {timeZone === undefined ? localTimeLabel : timeZone}
        </span>
        <time className="cph-digital-clock__readout" dateTime={toIsoDateTime(displayTime)}>
          <span className="cph-digital-clock__digits">{readout.timeText}</span>
          {readout.period !== undefined ? (
            <span className="cph-digital-clock__period">{readout.period}</span>
          ) : null}
        </time>
        <span className="cph-digital-clock__date">{formatFullDate(displayTime, locale)}</span>
      </div>
      {showControls ? (
        <fieldset className="cph-digital-clock__options">
          <legend className="cph-sr-only">Digital clock options</legend>
          <Checkbox
            isSelected={showSeconds}
            onChange={setShowSeconds}
            isDisabled={isDisabled}
            className="cph-digital-clock__option"
          >
            <span className="cph-digital-clock__option-box" aria-hidden="true" />
            <span className="cph-digital-clock__option-label">{secondsLabel}</span>
          </Checkbox>
          {value === undefined ? (
            <Checkbox
              isSelected={isLive}
              onChange={setIsLive}
              isDisabled={isDisabled}
              className="cph-digital-clock__option"
            >
              <span className="cph-digital-clock__option-box" aria-hidden="true" />
              <span className="cph-digital-clock__option-label">{liveLabel}</span>
            </Checkbox>
          ) : null}
          <Select
            aria-label={hourCycleLabel}
            selectedKey={hourCycle}
            onSelectionChange={(key) => {
              if (key === 12 || key === 24) {
                setHourCycle(key);
              }
            }}
            isDisabled={isDisabled}
            className="cph-digital-clock__format"
          >
            <Label className="cph-sr-only">{hourCycleLabel}</Label>
            <Button className="cph-digital-clock__format-trigger">
              <SelectValue />
              <ChevronDown aria-hidden className="cph-digital-clock__format-icon" size={16} />
            </Button>
            <Popover className="cph-menu__popover cph-digital-clock__format-popover">
              <ListBox className="cph-digital-clock__format-list" items={hourCycleOptions}>
                {(option) => (
                  <ListBoxItem
                    id={option.id}
                    textValue={option.label}
                    className="cph-digital-clock__format-option"
                  >
                    {option.label}
                  </ListBoxItem>
                )}
              </ListBox>
            </Popover>
          </Select>
        </fieldset>
      ) : null}
    </div>
  );
}
