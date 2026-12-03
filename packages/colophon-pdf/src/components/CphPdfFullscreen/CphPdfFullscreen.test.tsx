import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { CphPdfFullscreen } from "./CphPdfFullscreen";

const mocks = vi.hoisted(() => ({
  viewerHostRef: { current: null as HTMLDivElement | null },
}));

vi.mock("../../pdf/context", () => ({
  usePdfViewer: () => ({ viewerHostRef: mocks.viewerHostRef }),
}));

beforeEach(() => {
  Object.defineProperty(document, "fullscreenEnabled", { value: true, configurable: true });
});

function setupHost() {
  const host = document.createElement("div");
  const requestFullscreen = vi.fn(() => Promise.resolve());
  const exitFullscreen = vi.fn(() => Promise.resolve());
  Object.defineProperty(host, "requestFullscreen", {
    value: requestFullscreen,
    configurable: true,
  });
  Object.defineProperty(document, "exitFullscreen", {
    value: exitFullscreen,
    configurable: true,
  });
  Object.defineProperty(document, "fullscreenElement", {
    value: null,
    configurable: true,
  });
  mocks.viewerHostRef.current = host;
  return { host, requestFullscreen, exitFullscreen };
}

describe("CphPdfFullscreen", () => {
  beforeEach(() => {
    setupHost();
  });

  it("renders the enter-fullscreen toggle, disabled without support", () => {
    Object.defineProperty(document, "fullscreenEnabled", { value: false, configurable: true });
    render(<CphPdfFullscreen />);
    const button = screen.getByRole("button", { name: "Enter fullscreen" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-pressed", "false");
  });

  it("requests fullscreen on the viewer host and tracks the state", async () => {
    const user = userEvent.setup();
    const { host, requestFullscreen } = setupHost();
    render(<CphPdfFullscreen />);

    const button = screen.getByRole("button", { name: "Enter fullscreen" });
    expect(button).toBeEnabled();
    await user.click(button);
    expect(requestFullscreen).toHaveBeenCalledTimes(1);

    Object.defineProperty(document, "fullscreenElement", {
      value: host,
      configurable: true,
    });
    fireEvent(document, new Event("fullscreenchange"));
    expect(screen.getByRole("button", { name: "Exit fullscreen" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("exits fullscreen via the toggle", async () => {
    const user = userEvent.setup();
    const { host, requestFullscreen, exitFullscreen } = setupHost();
    render(<CphPdfFullscreen />);
    await user.click(screen.getByRole("button", { name: "Enter fullscreen" }));
    expect(requestFullscreen).toHaveBeenCalledTimes(1);

    Object.defineProperty(document, "fullscreenElement", {
      value: host,
      configurable: true,
    });
    fireEvent(document, new Event("fullscreenchange"));
    const exit = screen.getByRole("button", { name: "Exit fullscreen" });
    await user.click(exit);
    expect(exitFullscreen).toHaveBeenCalledTimes(1);
  });

  it("shows the exit state when the host is already fullscreen on mount", () => {
    const { host } = setupHost();
    Object.defineProperty(document, "fullscreenElement", {
      value: host,
      configurable: true,
    });
    render(<CphPdfFullscreen />);
    const button = screen.getByRole("button", { name: "Exit fullscreen" });
    expect(button).toHaveAttribute("aria-pressed", "true");
  });

  it("treats another element's fullscreen as not fullscreen", () => {
    setupHost();
    const other = document.createElement("div");
    Object.defineProperty(document, "fullscreenElement", {
      value: other,
      configurable: true,
    });
    render(<CphPdfFullscreen />);
    const button = screen.getByRole("button", { name: "Enter fullscreen" });
    expect(button).toHaveAttribute("aria-pressed", "false");
  });
});
