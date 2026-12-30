import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CphAlert } from "./CphAlert";

describe("CphAlert", () => {
  it("renders neutral status by default", () => {
    render(<CphAlert message="Corpus synced" />);
    const alert = screen.getByRole("status");
    expect(alert).toHaveAttribute("data-tone", "neutral");
    expect(alert).toHaveAttribute("data-variant", "inline");
    expect(alert).toHaveAttribute("aria-live", "polite");
    expect(alert).toHaveAttribute("aria-label", "Neutral alert");
    expect(screen.getByText("Corpus synced")).toBeVisible();
  });
  it("announces error tone assertively", () => {
    render(<CphAlert tone="error" message="Sync failed" />);
    const alert = screen.getByRole("alert");
    expect(alert).toHaveAttribute("data-tone", "error");
    expect(alert).toHaveAttribute("aria-live", "assertive");
    expect(alert).toHaveAttribute("aria-label", "Error alert");
  });
  it("maps sage and orange to polite status", () => {
    const { rerender } = render(<CphAlert tone="sage" message="Saved" />);
    expect(screen.getByRole("status")).toHaveAttribute("data-tone", "sage");
    rerender(<CphAlert tone="orange" message="Stale" />);
    expect(screen.getByRole("status")).toHaveAttribute("data-tone", "orange");
  });
  it("renders a header and drops the aria-label when present", () => {
    render(<CphAlert tone="error" header="Export failed" message="Try again" />);
    const alert = screen.getByRole("alert");
    expect(screen.getByText("Export failed")).toBeVisible();
    expect(alert).not.toHaveAttribute("aria-label");
  });
  it("renders a decorative icon", () => {
    render(<CphAlert icon={<svg data-testid="icon" />} message="Queued" />);
    expect(screen.getByTestId("icon").closest("span")).toHaveAttribute("aria-hidden", "true");
  });
  it("calls onDismiss when the dismiss button is pressed", async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    render(<CphAlert message="Queued" dismiss onDismiss={onDismiss} />);
    const dismissButton = screen.getByRole("button", { name: "Dismiss alert" });
    expect(dismissButton).toHaveClass("ease-cph-out");
    await user.click(dismissButton);
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
  it("renders an inert dismiss button without onDismiss", async () => {
    const user = userEvent.setup();
    render(<CphAlert message="Queued" dismiss />);
    const dismissButton = screen.getByRole("button", { name: "Dismiss alert" });
    await user.click(dismissButton);
    expect(dismissButton).toBeInTheDocument();
    expect(screen.getByRole("status")).toBeVisible();
  });
  it("adds the banner variant", () => {
    render(<CphAlert variant="banner" message="Digest ready" />);
    expect(screen.getByRole("status")).toHaveAttribute("data-variant", "banner");
  });
  it("merges className", () => {
    render(<CphAlert message="Queued" className="mt-4" />);
    expect(screen.getByRole("status")).toHaveClass("mt-4");
  });
});
