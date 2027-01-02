import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CphAnalogClock, CphDigitalClock, dateTimeFromObject } from "../../index";

describe("CphAnalogClock", () => {
  it("renders a caption and second-hand option by default", () => {
    render(
      <CphAnalogClock
        value={dateTimeFromObject({
          year: 2026,
          month: 5,
          day: 10,
          hour: 14,
          minute: 30,
          second: 15,
        })}
      />,
    );

    expect(screen.getByRole("checkbox", { name: "Second hand" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Second hand" })).toBeEnabled();
    expect(screen.getByText("14:30:15")).toBeVisible();
  });
});

describe("CphDigitalClock", () => {
  it("renders a 24-hour readout and format selector", () => {
    render(
      <CphDigitalClock
        value={dateTimeFromObject({ year: 2026, month: 5, day: 10, hour: 14, minute: 30 })}
      />,
    );

    expect(screen.getByText("14:30")).toBeVisible();
    expect(screen.getByText("Show seconds")).toBeVisible();
  });
});
