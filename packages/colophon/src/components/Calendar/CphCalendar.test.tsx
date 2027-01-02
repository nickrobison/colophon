import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CphCalendar, dateTimeFromObject } from "../../index";

describe("CphCalendar", () => {
  it("renders a single month grid with 42 day buttons", { timeout: 15_000 }, () => {
    render(<CphCalendar aria-label="Calendar" />);

    expect(screen.getByRole("application", { name: /Calendar/ })).toBeVisible();
    expect(screen.getByRole("grid")).toBeVisible();
    expect(screen.getAllByRole("button", { name: /,/ })).toHaveLength(42);
  });

  it("marks a controlled value as selected", () => {
    render(
      <CphCalendar
        aria-label="Calendar"
        value={dateTimeFromObject({ year: 2026, month: 5, day: 10 })}
      />,
    );

    const selected = screen.getByRole("button", {
      name: /May 10, 2026/,
    });
    expect(selected).toHaveAttribute("data-selected", "true");
  });
});
