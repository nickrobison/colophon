import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CphBadge } from "./Badge";
describe("CphBadge", () => {
  it("renders neutral by default", () => {
    render(<CphBadge>Alpha</CphBadge>);
    expect(screen.getByText("Alpha")).toHaveAttribute("data-tone", "neutral");
  });
  it("renders error tone with red role", () => {
    render(<CphBadge tone="error">3 urgent</CphBadge>);
    expect(screen.getByText("3 urgent")).toHaveAttribute("data-tone", "error");
  });
  it("merges className and forwards span attributes", () => {
    render(
      <CphBadge tone="sage" className="mt-4" role="status">
        Ready
      </CphBadge>,
    );
    expect(screen.getByRole("status")).toHaveClass("mt-4");
  });
  it("renders only the base class when no className is passed", () => {
    render(<CphBadge>Alpha</CphBadge>);
    expect(screen.getByText("Alpha")).toHaveAttribute("class", "cph-badge");
  });
});
