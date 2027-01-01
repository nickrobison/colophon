import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CphSyncStatus } from "./CphSyncStatus";

describe("CphSyncStatus", () => {
  it("renders a polite status by default with a decorative dot", () => {
    const { container } = render(<CphSyncStatus>Index synced 4m ago</CphSyncStatus>);

    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Index synced 4m ago");
    expect(status).toHaveAttribute("aria-live", "polite");
    expect(container.querySelector(".cph-sync-status__dot")).toHaveAttribute("aria-hidden", "true");
    expect(status).toHaveClass("cph-sync-status--neutral");
  });

  it("supports tone and disabling live-region semantics", () => {
    render(
      <CphSyncStatus tone="positive" live="off">
        Index synced
      </CphSyncStatus>,
    );
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.getByText("Index synced").parentElement).toHaveClass("cph-sync-status--positive");
  });

  it("merges a custom className", () => {
    const { container } = render(<CphSyncStatus className="mt-4">Synced</CphSyncStatus>);
    expect(container.firstElementChild?.classList.contains("cph-sync-status")).toBe(true);
    expect(container.firstElementChild?.classList.contains("mt-4")).toBe(true);
  });

  it("keeps the default class list free of extra entries", () => {
    const { container } = render(<CphSyncStatus>Synced</CphSyncStatus>);
    expect(container.firstElementChild).toHaveAttribute(
      "class",
      "cph-sync-status cph-sync-status--neutral",
    );
  });

  it("filters falsy entries when merging a custom className", () => {
    const { container } = render(<CphSyncStatus className="mt-4">Synced</CphSyncStatus>);
    expect(container.firstElementChild).toHaveAttribute(
      "class",
      "cph-sync-status cph-sync-status--neutral mt-4",
    );
  });
});
