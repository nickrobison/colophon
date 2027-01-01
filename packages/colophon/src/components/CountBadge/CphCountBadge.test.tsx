import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CphCountBadge } from "./CphCountBadge";

describe("CphCountBadge", () => {
  it("renders children without a count badge", () => {
    render(<CphCountBadge>Notifications</CphCountBadge>);
    expect(screen.getByText("Notifications")).toHaveClass("cph-count-badge");
    expect(document.querySelector(".cph-count-badge__value")).toBeNull();
  });

  it("hides the badge when count is zero", () => {
    render(<CphCountBadge count={0}>Notifications</CphCountBadge>);
    expect(document.querySelector(".cph-count-badge__value")).toBeNull();
  });

  it("renders the count when positive", () => {
    render(<CphCountBadge count={3}>Notifications</CphCountBadge>);
    expect(screen.getByText("3")).toHaveClass("cph-count-badge__value");
  });

  it("caps the displayed count at 99+", () => {
    render(<CphCountBadge count={150}>Notifications</CphCountBadge>);
    expect(screen.getByText("99+")).toHaveClass("cph-count-badge__value");
  });

  it("hides the badge value from the accessibility tree", () => {
    render(<CphCountBadge count={3}>Notifications</CphCountBadge>);
    expect(document.querySelector(".cph-count-badge__value")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });
  it("renders only the base class when no className is passed", () => {
    render(<CphCountBadge>Notifications</CphCountBadge>);
    expect(screen.getByText("Notifications")).toHaveAttribute("class", "cph-count-badge");
  });
  it("displays 99 without the plus for a count of exactly 99", () => {
    render(<CphCountBadge count={99}>Notifications</CphCountBadge>);
    expect(screen.getByText("99")).toHaveClass("cph-count-badge__value");
  });
});
