import { durationFromMillis } from "@nickrobison/colophon";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { notify } from "../../api/notify";
import { CphToastBody } from "./CphToastBody";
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
  it("keeps default notify toasts plain without meta copy or a timer band", async () => {
    render(<CphToaster />);
    notify.info("Plain toast", { id: "meta-plain" });
    await screen.findByText("Plain toast");
    const toast = document.querySelector("[data-sonner-toast]");
    expect(toast).not.toHaveClass("cph-toast--meta");
    expect(toast?.querySelector(".cph-toast__body")).toBeNull();
    expect(toast?.querySelector(".cph-toast__meta")).toBeNull();
    expect(toast?.querySelector(".cph-toast__timer")).toBeNull();
  });

  it("shows tone/dismissal meta and a timer bar for opted-in auto toasts", async () => {
    render(<CphToaster />);
    notify.info("Auto toast", {
      id: "meta-auto",
      description: "Details",
      body: CphToastBody,
    });
    await screen.findByText("Auto toast");
    const body = screen.getByText("Auto toast").closest(".cph-toast__body");
    expect(body).not.toBeNull();
    expect(within(body as HTMLElement).getByText("info · Closes in 5s")).toBeVisible();
    expect(within(body as HTMLElement).getByText("Details")).toBeVisible();
    const toast = screen.getByText("Auto toast").closest("[data-sonner-toast]");
    expect(toast).toHaveClass("cph-toast--meta");
    expect(body?.querySelector(".cph-toast__timer")).not.toBeNull();
  });

  it("shows Manual copy and no timer bar for manual toasts", async () => {
    render(<CphToaster />);
    notify.warning("Manual toast", {
      id: "meta-manual",
      duration: "manual",
      body: CphToastBody,
    });
    await screen.findByText("Manual toast");
    expect(screen.getByText("warning · Manual")).toBeVisible();
    const body = screen.getByText("Manual toast").closest(".cph-toast__body");
    expect(body?.querySelector(".cph-toast__timer")).toBeNull();
  });

  it("treats duration zero as persistent with Manual copy and no timer bar", async () => {
    render(<CphToaster />);
    notify.success("Persistent toast", {
      id: "meta-persistent",
      duration: durationFromMillis(0),
      body: CphToastBody,
    });
    await screen.findByText("Persistent toast");
    expect(screen.getByText("success · Manual")).toBeVisible();
    const body = screen.getByText("Persistent toast").closest(".cph-toast__body");
    expect(body?.querySelector(".cph-toast__timer")).toBeNull();
  });

  it("reflects a custom numeric duration in the meta copy", async () => {
    render(<CphToaster />);
    notify.success("Timed toast", {
      id: "meta-timed",
      duration: durationFromMillis(3000),
      body: CphToastBody,
    });
    await screen.findByText("Timed toast");
    expect(screen.getByText("success · Closes in 3s")).toBeVisible();
  });

  it("uses alert semantics for error toasts", async () => {
    render(<CphToaster />);
    notify.error("Error toast", { id: "meta-error", body: CphToastBody });
    await screen.findByText("Error toast");
    expect(screen.getByRole("alert")).toHaveTextContent("error · Closes in 5s");
  });
});
