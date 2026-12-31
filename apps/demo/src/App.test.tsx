import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { App } from "./App";

function root(): HTMLElement {
  const el = document.querySelector<HTMLElement>(".cph-root");
  if (el === null || el === undefined) {
    throw new Error(".cph-root not found");
  }
  return el;
}

describe("demo config integration", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState({}, "", "/");
  });

  it("renders the provider stack with schema defaults", () => {
    render(<App />);
    expect(root()).toHaveAttribute("data-density", "comfortable");
    expect(root()).toHaveAttribute("data-theme", "light");
  });

  it("applies URL params as seed config", () => {
    window.history.replaceState({}, "", "/?density=compact&theme=dark");
    render(<App />);
    expect(root()).toHaveAttribute("data-density", "compact");
    expect(root()).toHaveAttribute("data-theme", "dark");
  });

  it("opens the inquiry register table view via URL param", () => {
    window.history.replaceState({}, "", "/?view=table");
    render(<App />);
    expect(screen.getByRole("grid", { name: "Inquiries" })).toBeVisible();
  });

  it("writes a density preference and persists to storage", async () => {
    render(<App />);
    fireEvent.click(screen.getByRole("radio", { name: "Compact density" }));
    await waitFor(() => {
      expect(root()).toHaveAttribute("data-density", "compact");
    });
    await waitFor(() => {
      expect(window.localStorage.getItem("colophon.preferences")).toContain("compact");
    });
  });

  it("keeps sibling preferences when setting theme after density", async () => {
    render(<App />);
    fireEvent.click(screen.getByRole("radio", { name: "Compact density" }));
    await waitFor(() => {
      expect(root()).toHaveAttribute("data-density", "compact");
    });
    fireEvent.click(screen.getByRole("button", { name: "Switch to dark mode" }));
    await waitFor(() => {
      expect(root()).toHaveAttribute("data-theme", "dark");
    });
    const stored = JSON.parse(window.localStorage.getItem("colophon.preferences") ?? "{}");
    expect(stored.core).toEqual({ density: "compact", theme: "dark" });
  });

  it("remount reads the persisted density preference", async () => {
    const { unmount } = render(<App />);
    fireEvent.click(screen.getByRole("radio", { name: "Compact density" }));
    await waitFor(() => {
      expect(root()).toHaveAttribute("data-density", "compact");
    });
    unmount();
    render(<App />);
    await waitFor(() => {
      expect(root()).toHaveAttribute("data-density", "compact");
    });
  });
});
