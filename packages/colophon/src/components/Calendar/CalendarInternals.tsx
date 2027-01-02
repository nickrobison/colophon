import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ReactElement, ReactNode } from "react";
import {
  Button,
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  CalendarHeaderCell,
  CalendarHeading,
  Text,
  useLocale,
} from "react-aria-components";

import { composeClassName } from "../../utils/composeClassName";

export function CalendarHeaderBar({ className }: Readonly<{ className?: string }>): ReactElement {
  const locale = useLocale();
  return (
    <div className={composeClassName("cph-calendar__header", className)}>
      <Button slot="previous" className="cph-calendar__nav-button">
        {locale.direction === "rtl" ? (
          <ChevronRight aria-hidden size={16} />
        ) : (
          <ChevronLeft aria-hidden size={16} />
        )}
      </Button>
      <CalendarHeading className="cph-calendar__heading" aria-live="polite" />
      <Button slot="next" className="cph-calendar__nav-button">
        {locale.direction === "rtl" ? (
          <ChevronLeft aria-hidden size={16} />
        ) : (
          <ChevronRight aria-hidden size={16} />
        )}
      </Button>
    </div>
  );
}

export function CalendarGridContent({
  renderCell,
}: Readonly<{ renderCell?: (props: { formattedDate: string }) => ReactNode }>): ReactElement {
  return (
    <CalendarGrid className="cph-calendar__grid" weekdayStyle="long">
      <CalendarGridHeader>
        {(day) => (
          <CalendarHeaderCell className="cph-calendar__weekday" aria-label={day}>
            {Array.from(day).slice(0, 2).join("")}
          </CalendarHeaderCell>
        )}
      </CalendarGridHeader>
      <CalendarGridBody>
        {(date) => (
          <CalendarCell date={date} className="cph-calendar__cell">
            {({ formattedDate }) =>
              renderCell ? (
                renderCell({ formattedDate })
              ) : (
                <span className="cph-calendar__day">{formattedDate}</span>
              )
            }
          </CalendarCell>
        )}
      </CalendarGridBody>
    </CalendarGrid>
  );
}

export function CalendarErrorMessage({
  message,
}: Readonly<{ message?: ReactNode }>): ReactElement | null {
  if (message === undefined) {
    return null;
  }
  return (
    <Text slot="errorMessage" className="cph-calendar__error">
      {message}
    </Text>
  );
}
