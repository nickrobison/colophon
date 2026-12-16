import { render, screen } from "@testing-library/react";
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
