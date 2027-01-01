import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CphProcessingBadge } from "./CphProcessingBadge";

describe("CphProcessingBadge", () => {
  it("renders a pending chip with spinner and label", () => {
    render(<CphProcessingBadge status="pending" label="KPL-041" />);
    const badge = screen.getByRole("status");
    expect(badge).toHaveAttribute("data-status", "pending");
    expect(badge).toHaveAttribute("data-tone", "neutral");
    expect(badge).toHaveAttribute("aria-live", "polite");
    expect(screen.getByText("KPL-041")).toBeVisible();
    expect(badge.querySelector("span[aria-hidden='true'] svg")).toHaveClass("cph-spin");
    expect(screen.queryByRole("button")).toBeNull();
  });
  it("renders a neutral chip without spinner while available", () => {
    render(<CphProcessingBadge status="available" label="KPL-041" />);
    const badge = screen.getByRole("status");
    expect(badge).toHaveAttribute("data-status", "available");
    expect(badge).toHaveAttribute("data-tone", "sage");
    expect(screen.getByText("KPL-041")).toBeVisible();
    expect(badge.querySelector(".cph-spin")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });
  it("renders a success checkmark while available", () => {
    render(<CphProcessingBadge status="available" label="KPL-041" />);
    const badge = screen.getByRole("status");
    expect(badge.querySelector("span[aria-hidden='true'] svg")).not.toBeNull();
  });
  it("renders an alert chip with the error message when failed", () => {
    render(<CphProcessingBadge status="failed" label="KPL-041" message="Ingest timed out" />);
    const badge = screen.getByRole("alert");
    expect(badge).toHaveAttribute("data-status", "failed");
    expect(badge).toHaveAttribute("data-tone", "error");
    expect(badge).toHaveAttribute("aria-live", "assertive");
    expect(screen.getByText("Ingest timed out")).toBeVisible();
  });
  it("falls back to the label when a failed chip has no message", () => {
    render(<CphProcessingBadge status="failed" label="KPL-041" />);
    expect(screen.getByText("KPL-041")).toBeVisible();
  });
  it("renders a retry button and fires onRetry when failed", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(<CphProcessingBadge status="failed" label="KPL-041" onRetry={onRetry} />);
    const retryButton = screen.getByRole("button", { name: "Retry processing" });
    expect(retryButton).toHaveClass("ease-cph-out");
    await user.click(retryButton);
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
  it("omits the retry button when no onRetry handler is provided", () => {
    render(<CphProcessingBadge status="failed" label="KPL-041" />);
    expect(screen.queryByRole("button")).toBeNull();
  });
  it("merges className", () => {
    render(<CphProcessingBadge status="available" label="KPL-041" className="mt-4" />);
    expect(screen.getByRole("status")).toHaveClass("mt-4");
  });
  it("renders only the base class when no className is passed", () => {
    render(<CphProcessingBadge status="pending" label="KPL-041" />);
    expect(screen.getByRole("status")).toHaveAttribute(
      "class",
      "cph-badge gap-cph-2 whitespace-nowrap",
    );
  });
  it("renders only the pending spinner, not the available check, while pending", () => {
    const { container } = render(<CphProcessingBadge status="pending" label="KPL-041" />);
    expect(container.querySelectorAll("svg")).toHaveLength(1);
  });
});
