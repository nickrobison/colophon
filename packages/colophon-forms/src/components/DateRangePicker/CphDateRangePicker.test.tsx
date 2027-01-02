import { CphProvider, dateTimeFromObject } from "@nickrobison/colophon";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CphDateRangePicker } from "./CphDateRangePicker";

describe("CphDateRangePicker", () => {
  it("renders label, help and trigger button", () => {
    render(
      <CphProvider>
        <CphDateRangePicker label="Review window" help="Choose dates." />
      </CphProvider>,
    );

    expect(screen.getByText("Review window")).toBeVisible();
    expect(screen.getByText("Choose dates.")).toBeVisible();
    expect(screen.getByRole("button", { name: /Open Review window calendar/ })).toBeVisible();
  });

  it("renders controlled Luxon range values in both inputs", () => {
    const start = dateTimeFromObject({ year: 2026, month: 5, day: 10 });
    const end = dateTimeFromObject({ year: 2026, month: 5, day: 12 });

    render(
      <CphProvider>
        <CphDateRangePicker label="Review window" value={{ start, end }} />
      </CphProvider>,
    );

    expect(screen.getByRole("spinbutton", { name: /month, Start Date/ })).toHaveTextContent("5");
    expect(screen.getByRole("spinbutton", { name: /day, Start Date/ })).toHaveTextContent("10");
    expect(screen.getByRole("spinbutton", { name: /month, End Date/ })).toHaveTextContent("5");
    expect(screen.getByRole("spinbutton", { name: /day, End Date/ })).toHaveTextContent("12");
  });
});
