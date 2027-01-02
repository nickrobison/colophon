import { CphProvider, dateTimeFromObject } from "@nickrobison/colophon";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CphTimeField } from "./CphTimeField";

describe("CphTimeField", () => {
  it("renders label, help and time segments", () => {
    render(
      <CphProvider>
        <CphTimeField label="Reminder time" help="Enter a time." />
      </CphProvider>,
    );

    expect(screen.getByText("Reminder time")).toBeVisible();
    expect(screen.getByText("Enter a time.")).toBeVisible();
    expect(screen.getByRole("spinbutton", { name: /hour, Reminder time/ })).toBeVisible();
  });

  it("renders a controlled Luxon time value", () => {
    render(
      <CphProvider>
        <CphTimeField
          label="Reminder time"
          value={dateTimeFromObject({
            year: 2026,
            month: 5,
            day: 10,
            hour: 14,
            minute: 30,
            second: 45,
          })}
          granularity="second"
          hourCycle={24}
        />
      </CphProvider>,
    );

    expect(screen.getByRole("spinbutton", { name: /hour, Reminder time/ })).toHaveTextContent("14");
    expect(screen.getByRole("spinbutton", { name: /minute, Reminder time/ })).toHaveTextContent(
      "30",
    );
    expect(screen.getByRole("spinbutton", { name: /second, Reminder time/ })).toHaveTextContent(
      "45",
    );
  });
});
