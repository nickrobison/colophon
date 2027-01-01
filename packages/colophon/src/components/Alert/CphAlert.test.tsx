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
  it("renders the exact default class list when no className is passed", () => {
    render(<CphAlert message="Queued" />);
    expect(screen.getByRole("status")).toHaveAttribute(
      "class",
      "flex items-start gap-cph-3 border-cph-line p-cph-3 font-cph-mono text-[0.62rem] leading-normal tracking-[0.03em] text-cph-ink border-l-cph-line-dark bg-cph-paper-deep rounded-cph-sm border-y border-r border-l-[3px]",
    );
  });
  it("renders no header element when no header is given", () => {
    const { container } = render(<CphAlert message="Queued" />);
    expect(container.querySelector("strong")).toBeNull();
  });
  it("renders the header inside a strong element", () => {
    const { container } = render(<CphAlert header="Export failed" message="Try again" />);
    expect(container.querySelector("strong")).not.toBeNull();
  });
  it("renders no message element when no message is given", () => {
    const { container } = render(<CphAlert tone="error" />);
    expect(container.querySelector(".text-cph-ink-soft")).toBeNull();
  });
});
