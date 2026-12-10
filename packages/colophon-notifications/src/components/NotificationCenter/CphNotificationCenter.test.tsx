import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { notify } from "../../api/notify";
import { clearNotifications } from "../../store/notificationStore";
import { CphNotificationCenter } from "./CphNotificationCenter";

class IntersectionObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal("IntersectionObserver", IntersectionObserverStub);

describe("CphNotificationCenter", () => {
  beforeEach(() => {
    clearNotifications();
  });

  it("exposes the trigger with the unread count", () => {
    render(<CphNotificationCenter />);
    expect(screen.getByRole("button", { name: "Notifications, 0 unread" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Notifications, 0 unread" })).toHaveClass(
      "cph-icon-button",
    );
  });

  it("opens the pane when the trigger is pressed", async () => {
    const user = userEvent.setup();
    render(<CphNotificationCenter />);
    await user.click(screen.getByRole("button", { name: "Notifications, 0 unread" }));
    expect(await screen.findByRole("heading", { name: "Notifications" })).toBeInTheDocument();
  });

  it("lists recorded notifications and marks one read", async () => {
    const user = userEvent.setup();
    render(<CphNotificationCenter />);
    notify.success("Inquiry published", { id: "n1" });
    expect(
      await screen.findByRole("button", { name: "Notifications, 1 unread" }),
    ).toBeInTheDocument();

    await user.click(await screen.findByRole("button", { name: "Notifications, 1 unread" }));
    expect(await screen.findByText("Inquiry published")).toBeInTheDocument();
    expect(screen.getByText("Now · success")).toBeInTheDocument();
    const markButton = screen.getByRole("button", { name: "Mark Inquiry published as read" });
    expect(markButton).toHaveClass("cph-icon-button");
    await user.click(markButton);
    await waitFor(() => {
      expect(
        screen.queryByRole("button", { name: "Mark Inquiry published as read" }),
      ).not.toBeInTheDocument();
    });
    const closeButton = screen.getByRole("button", { name: "Close notifications" });
    expect(closeButton).toHaveClass("cph-icon-button");
    await user.click(closeButton);
    expect(
      await screen.findByRole("button", { name: "Notifications, 0 unread" }),
    ).toBeInTheDocument();
  });

  it("clears the history from the pane", async () => {
    const user = userEvent.setup();
    render(<CphNotificationCenter />);
    notify.error("Archive sync interrupted", { id: "n2" });
    await user.click(await screen.findByRole("button", { name: "Notifications, 1 unread" }));
    expect(await screen.findByText("Archive sync interrupted")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(await screen.findByText("The ledger is clear.")).toBeInTheDocument();
  });
});
