import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { CphPdfSaveState } from "./CphPdfSaveState";

const mocks = vi.hoisted(() => ({
  contextValue: {
    annotations: [],
    status: "ready",
    dirty: false,
    save: vi.fn(),
    rollback: vi.fn(),
  },
}));

vi.mock("../../pdf/annotationsContext", () => ({
  useCphPdfAnnotations: () => mocks.contextValue,
}));

describe("CphPdfSaveState", () => {
  beforeEach(() => {
    mocks.contextValue.status = "ready";
    mocks.contextValue.dirty = false;
  });

  it("renders the saved message via polite live region", () => {
    render(<CphPdfSaveState />);

    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("All changes saved.");
    expect(status).toHaveAttribute("aria-live", "polite");
  });

  it("renders the dirty message while changes are unsaved", () => {
    mocks.contextValue.dirty = true;

    render(<CphPdfSaveState />);

    expect(screen.getByText("Unsaved changes.")).toBeInTheDocument();
  });

  it("renders nothing while the annotation state is loading", () => {
    mocks.contextValue.status = "loading";

    const { container } = render(<CphPdfSaveState />);

    expect(container).toBeEmptyDOMElement();
  });
});
