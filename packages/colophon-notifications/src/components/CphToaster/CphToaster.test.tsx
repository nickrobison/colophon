import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { notify } from "../../api/notify";
import { CphToaster } from "./CphToaster";

describe("CphToaster", () => {
  it("renders toasts fired through the notify API", async () => {
    render(<CphToaster />);
    notify.success("Hello toast", { id: "toaster-1" });
    expect(await screen.findByText("Hello toast")).toBeInTheDocument();
  });

  it("wires the headless classNames and tone modifier", async () => {
    render(<CphToaster />);
    notify.success("Styled toast", { id: "toaster-styled" });
    const toast = await screen.findByText("Styled toast").then(() => {
      const element = document.querySelector("[data-sonner-toast]");
      expect(element).not.toBeNull();
      return element as HTMLElement;
    });
    expect(toast).toHaveClass("cph-toast");
    expect(toast).toHaveClass("cph-toast--success");
    expect(toast).toHaveAttribute("data-type", "success");
  });

  it("dedupes toasts that share an id", async () => {
    render(<CphToaster />);
    notify.info("Deduped", { id: "toaster-dup" });
    notify.info("Deduped", { id: "toaster-dup" });
    await screen.findByText("Deduped");
    expect(screen.getAllByText("Deduped")).toHaveLength(1);
  });

  it("renders toast actions", async () => {
    render(<CphToaster />);
    notify.success("Job submitted", {
      id: "toaster-action",
      action: { label: "Undo", onClick: () => {} },
    });
    expect(await screen.findByRole("button", { name: "Undo" })).toBeInTheDocument();
  });

  it("renders a close button on each toast by default", async () => {
    render(<CphToaster />);
    notify.info("With close", { id: "toaster-close" });
    const closeButton = await screen.findByRole("button", { name: "Dismiss toast" });
    expect(closeButton).toBeInTheDocument();
    expect(closeButton).toHaveClass("cph-toast__close");
  });
});

describe("CphToaster meta and timer", () => {
  it("shows tone/dismissal meta and a timer bar for auto toasts", async () => {
    render(<CphToaster />);
    notify.info("Auto toast", { id: "meta-auto", description: "Details" });
    await screen.findByText("Auto toast");
    const body = screen.getByText("Auto toast").closest(".cph-toast__body");
    expect(body).not.toBeNull();
    expect(within(body as HTMLElement).getByText("info · Closes in 5s")).toBeVisible();
    expect(within(body as HTMLElement).getByText("Details")).toBeVisible();
    expect(body?.querySelector(".cph-toast__timer")).not.toBeNull();
  });

  it("shows Manual copy and no timer bar for manual toasts", async () => {
    render(<CphToaster />);
    notify.warning("Manual toast", { id: "meta-manual", duration: "manual" });
    await screen.findByText("Manual toast");
    expect(screen.getByText("warning · Manual")).toBeVisible();
    const body = screen.getByText("Manual toast").closest(".cph-toast__body");
    expect(body?.querySelector(".cph-toast__timer")).toBeNull();
  });

  it("reflects a custom numeric duration in the meta copy", async () => {
    render(<CphToaster />);
    notify.success("Timed toast", { id: "meta-timed", duration: 3000 });
    await screen.findByText("Timed toast");
    expect(screen.getByText("success · Closes in 3s")).toBeVisible();
  });

  it("uses alert semantics for error toasts", async () => {
    render(<CphToaster />);
    notify.error("Error toast", { id: "meta-error" });
    await screen.findByText("Error toast");
    expect(screen.getByRole("alert")).toHaveTextContent("error · Closes in 5s");
  });
});
