import {
  CphAnalogClock,
  CphCalendar,
  CphDigitalClock,
  formatFullDate,
  startOfToday,
  toIsoDate,
  useCphDensityValue,
  type CphDateTime,
} from "@nickrobison/colophon";
import { useId, useRef, useState, type ReactElement, type ReactNode } from "react";

import { CphDatePicker } from "../DatePicker/CphDatePicker";

export interface CphDateTimeSectionProps {
  readonly value?: CphDateTime | null;
  readonly defaultValue?: CphDateTime | null;
  readonly onChange?: (value: CphDateTime | null) => void;
  readonly eyebrow?: ReactNode;
  readonly title?: ReactNode;
  readonly description?: ReactNode;
  readonly className?: string;
}

export function CphDateTimeSection(props: Readonly<CphDateTimeSectionProps>): ReactElement {
  const {
    value,
    defaultValue,
    onChange,
    eyebrow = "03 / Interface primitives",
    title = "Date & time",
    description = "Read local time, browse the calendar, or choose a specific date.",
    className = "",
  } = props;

  const [internalSelected, setInternalSelected] = useState<CphDateTime | null>(
    defaultValue === undefined ? startOfToday() : defaultValue,
  );
  const [focused, setFocused] = useState<CphDateTime>(
    (value === undefined ? (defaultValue === undefined ? startOfToday() : defaultValue) : value) ??
      startOfToday(),
  );
  const datePickerContainerRef = useRef<HTMLDivElement>(null);

  const selected = value === undefined ? internalSelected : value;

  function handleDateChange(next: CphDateTime | null): void {
    if (value === undefined) {
      setInternalSelected(next);
    }
    onChange?.(next);
    if (next !== null) {
      setFocused(next);
    }
  }

  function handleFocusChange(next: CphDateTime): void {
    setFocused(next);
  }

  function handleToday(): void {
    handleDateChange(startOfToday());
  }

  function handleClear(): void {
    if (value === undefined) {
      setInternalSelected(null);
    }
    onChange?.(null);
    const monthSegment =
      datePickerContainerRef.current?.querySelector<HTMLElement>('[data-type="month"]');
    monthSegment?.focus();
  }

  const density = useCphDensityValue();
  const titleId = useId();
  const calendarHeadingId = useId();
  const descriptionId = useId();

  return (
    <section className={`cph-datetime-section ${className}`.trim()} aria-labelledby={titleId}>
      <div className="cph-datetime-section__header">
        {density !== "dense" && eyebrow !== undefined ? (
          <span className="cph-datetime-section__eyebrow">{eyebrow}</span>
        ) : null}
        <h2 id={titleId} className="cph-datetime-section__title">
          {title}
        </h2>
        {density === "comfortable" && description !== undefined ? (
          <p id={descriptionId} className="cph-datetime-section__description">
            {description}
          </p>
        ) : null}
      </div>
      <div className="cph-datetime-section__grid">
        <article className="cph-datetime-card">
          {density !== "compact" && density !== "dense" ? (
            <div className="cph-datetime-card__header">
              <span className="cph-datetime-card__index">A / Dial</span>
              <h3 className="cph-datetime-card__title">Analog clock</h3>
            </div>
          ) : (
            <div className="cph-datetime-card__header">
              <h3 className="cph-datetime-card__title">Analog clock</h3>
            </div>
          )}
          <div className="cph-datetime-card__body">
            <CphAnalogClock />
          </div>
        </article>

        <article className="cph-datetime-card">
          {density !== "compact" && density !== "dense" ? (
            <div className="cph-datetime-card__header">
              <span className="cph-datetime-card__index">B / Readout</span>
              <h3 className="cph-datetime-card__title">Digital clock</h3>
            </div>
          ) : (
            <div className="cph-datetime-card__header">
              <h3 className="cph-datetime-card__title">Digital clock</h3>
            </div>
          )}
          <div className="cph-datetime-card__body">
            <CphDigitalClock />
          </div>
        </article>

        <article className="cph-datetime-card">
          {density !== "compact" && density !== "dense" ? (
            <div className="cph-datetime-card__header">
              <span className="cph-datetime-card__index">C / Month grid</span>
              <h3 id={calendarHeadingId} className="cph-datetime-card__title">
                Calendar
              </h3>
            </div>
          ) : (
            <div className="cph-datetime-card__header">
              <h3 id={calendarHeadingId} className="cph-datetime-card__title">
                Calendar
              </h3>
            </div>
          )}
          <div className="cph-datetime-card__body">
            <CphCalendar
              aria-labelledby={calendarHeadingId}
              value={selected}
              onChange={handleDateChange}
              focusedValue={value !== undefined && value !== null ? value : focused}
              onFocusChange={handleFocusChange}
            />
          </div>
        </article>

        <article className="cph-datetime-card">
          {density !== "compact" && density !== "dense" ? (
            <div className="cph-datetime-card__header">
              <span className="cph-datetime-card__index">D / Date input</span>
              <h3 className="cph-datetime-card__title">Date picker</h3>
            </div>
          ) : (
            <div className="cph-datetime-card__header">
              <h3 className="cph-datetime-card__title">Date picker</h3>
            </div>
          )}
          <div className="cph-datetime-card__body">
            <div ref={datePickerContainerRef}>
              <CphDatePicker
                label="Select a date"
                help="Type a date or use the picker. Your choice also updates the calendar."
                value={selected}
                onChange={handleDateChange}
              />
            </div>
            <div className="cph-datetime-summary">
              <span className="cph-datetime-summary__label">Selected date</span>
              <output className="cph-datetime-summary__value">
                {selected === null ? (
                  "No date selected"
                ) : (
                  <time dateTime={toIsoDate(selected)}>{formatFullDate(selected, "en-US")}</time>
                )}
              </output>
            </div>
            <div className="cph-datetime-actions">
              <button type="button" className="cph-datetime-action" onClick={handleToday}>
                Today
              </button>
              <button
                type="button"
                className="cph-datetime-action"
                disabled={selected === null}
                onClick={handleClear}
              >
                Clear date
              </button>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
