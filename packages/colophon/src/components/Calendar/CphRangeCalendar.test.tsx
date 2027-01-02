import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CphRangeCalendar, dateTimeFromObject } from "../../index";

describe("CphRangeCalendar", () => {
  it("renders a single month grid with 42 day buttons", { timeout: 15_000 }, () => {
    render(<CphRangeCalendar aria-label="Calendar range" />);

    expect(screen.getByRole("application", { name: /Calendar range/ })).toBeVisible();
    expect(screen.getAllByRole("button", { name: /,/ })).toHaveLength(42);
  });

  it("renders a controlled selected range", () => {
    const start = dateTimeFromObject({ year: 2026, month: 5, day: 10 });
    const end = dateTimeFromObject({ year: 2026, month: 5, day: 12 });

    const { container } = render(
      <CphRangeCalendar aria-label="Calendar range" value={{ start, end }} />,
    );

    expect(container.querySelector('[data-selection-start="true"]')).not.toBeNull();
    expect(container.querySelector('[data-selection-end="true"]')).not.toBeNull();
    expect(
      container.querySelector(
        '[data-selected="true"]:not([data-selection-start]):not([data-selection-end])',
      ),
    ).not.toBeNull();
  });
});
