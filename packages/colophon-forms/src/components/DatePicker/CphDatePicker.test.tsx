import { CphProvider, dateTimeFromObject } from "@nickrobison/colophon";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CphDatePicker } from "./CphDatePicker";

describe("CphDatePicker", () => {
  it("renders label, help and trigger button", () => {
    render(
      <CphProvider>
        <CphDatePicker label="Start date" help="Pick a date." />
      </CphProvider>,
    );

    expect(screen.getByText("Start date")).toBeVisible();
    expect(screen.getByText("Pick a date.")).toBeVisible();
    expect(screen.getByRole("button", { name: /Open Start date calendar/ })).toBeVisible();
  });

  it("renders a controlled Luxon value in its segments", () => {
    render(
      <CphProvider>
        <CphDatePicker
          label="Start date"
          value={dateTimeFromObject({ year: 2026, month: 5, day: 10 })}
        />
      </CphProvider>,
    );

    expect(screen.getByRole("spinbutton", { name: /month, Start date/ })).toHaveTextContent("5");
    expect(screen.getByRole("spinbutton", { name: /day, Start date/ })).toHaveTextContent("10");
    expect(screen.getByRole("spinbutton", { name: /year, Start date/ })).toHaveTextContent("2026");
  });
});
