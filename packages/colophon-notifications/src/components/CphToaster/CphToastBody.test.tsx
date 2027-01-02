import { durationFromMillis } from "@nickrobison/colophon";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CphToastBody } from "./CphToastBody";

describe("CphToastBody", () => {
  it("renders meta copy, message and timer with the given duration", () => {
    const { container } = render(
      <CphToastBody
        tone="info"
        title="Auto toast"
        message="Details"
        duration={durationFromMillis(5000)}
      />,
    );
    const status = screen.getByRole("status");
    expect(status.tagName).toBe("OUTPUT");
    expect(status).toHaveTextContent("info · Closes in 5s");
    expect(status).toHaveTextContent("Auto toast");
    expect(status).toHaveTextContent("Details");
    const timer = container.querySelector<HTMLElement>(".cph-toast__timer");
    expect(timer?.style.animationDuration).toBe("5000ms");
  });

  it("formats seconds, milliseconds and persistent durations", () => {
    const { rerender, container } = render(
      <CphToastBody tone="success" title="Timed" duration={durationFromMillis(3000)} />,
    );
    expect(screen.getByText("success · Closes in 3s")).toBeVisible();

    rerender(<CphToastBody tone="success" title="Timed" duration={durationFromMillis(1500)} />);
    expect(screen.getByText("success · Closes in 1500ms")).toBeVisible();

    rerender(<CphToastBody tone="success" title="Timed" duration="manual" />);
    expect(screen.getByText("success · Manual")).toBeVisible();
    expect(container.querySelector(".cph-toast__timer")).toBeNull();

    rerender(<CphToastBody tone="success" title="Timed" duration={durationFromMillis(0)} />);
    expect(screen.getByText("success · Manual")).toBeVisible();
    expect(container.querySelector(".cph-toast__timer")).toBeNull();
  });

  it("allows the meta separator and the duration copy to be overridden", () => {
    const { rerender } = render(
      <CphToastBody
        tone="info"
        title="Auto toast"
        duration={durationFromMillis(5000)}
        metaSeparator=" — "
        formatDuration={(duration) =>
          duration === "manual" ? "Persistent" : `dismissed in ${duration.toMillis()}ms`
        }
      />,
    );
    expect(screen.getByText("info — dismissed in 5000ms")).toBeVisible();

    rerender(
      <CphToastBody
        tone="success"
        title="Timed"
        duration="manual"
        formatDuration={() => "Persistent"}
      />,
    );
    expect(screen.getByText("success · Persistent")).toBeVisible();
  });

  it("uses alert semantics for error toasts", () => {
    render(<CphToastBody tone="error" title="Upload failed" duration={durationFromMillis(5000)} />);
    expect(screen.getByRole("alert")).toHaveTextContent("error · Closes in 5s");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("allows hiding the meta line and timer independently", () => {
    const { rerender, container } = render(
      <CphToastBody
        tone="warning"
        title="Heads up"
        duration={durationFromMillis(5000)}
        showMeta={false}
      />,
    );
    expect(screen.queryByText("warning · Closes in 5s")).not.toBeInTheDocument();
    expect(screen.getByText("Heads up")).toBeVisible();
    expect(container.querySelector(".cph-toast__timer")).not.toBeNull();

    rerender(
      <CphToastBody
        tone="warning"
        title="Heads up"
        duration={durationFromMillis(5000)}
        showTimer={false}
      />,
    );
    expect(screen.getByText("warning · Closes in 5s")).toBeVisible();
    expect(container.querySelector(".cph-toast__timer")).toBeNull();
  });
});
