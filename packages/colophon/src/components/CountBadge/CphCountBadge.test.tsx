import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CphCountBadge } from "./CphCountBadge";

describe("CphCountBadge", () => {
  it("renders children without a count badge", () => {
    render(<CphCountBadge>Notifications</CphCountBadge>);
    expect(screen.getByText("Notifications")).toBeInTheDocument();
    expect(document.querySelector(".cph-count-badge__value")).toBeNull();
  });

  it("hides the badge for zero count", () => {
    render(<CphCountBadge count={0}>Notifications</CphCountBadge>);
    expect(document.querySelector(".cph-count-badge__value")).toBeNull();
  });

  it("renders the count when positive", () => {
    render(<CphCountBadge count={3}>Notifications</CphCountBadge>);
    expect(screen.getByText("3")).toHaveClass("cph-count-badge__value");
  });
});
