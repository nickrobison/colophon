import { CphProvider } from "@nickrobison/colophon";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CphDateTimeSection } from "./CphDateTimeSection";

describe("CphDateTimeSection", () => {
  it("renders the four Figma date and time cards", () => {
    render(
      <CphProvider>
        <CphDateTimeSection />
      </CphProvider>,
    );

    expect(screen.getByRole("heading", { name: "Date & time" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "Analog clock" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "Digital clock" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "Calendar" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "Date picker" })).toBeVisible();
  });
});
