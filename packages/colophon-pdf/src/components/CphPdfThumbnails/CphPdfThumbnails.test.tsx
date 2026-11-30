import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { CphPdfThumbnails } from "./CphPdfThumbnails";

const mocks = vi.hoisted(() => ({
  reveal: vi.fn(),
  goTo: vi.fn(),
}));

vi.mock("@embedpdf/react", () => ({
  Stage: ({ children }: { children: (page: unknown) => unknown }) => children({ pageIndex: 0 }),
  RenderLayer: () => null,
  useStage: () => ({ reveal: mocks.reveal }),
  createCapabilityToken: () => ({ id: "cph-pdf-thumbnails" }),
}));

vi.mock("../../pdf/pageStateContext", () => ({
  usePdfPageState: () => ({ page: 2, pageCount: 3, goTo: mocks.goTo }),
}));

describe("CphPdfThumbnails", () => {
  beforeEach(() => {
    mocks.reveal.mockClear();
    mocks.goTo.mockClear();
  });

  it("renders a labeled thumbnail button for the visible page", () => {
    render(<CphPdfThumbnails />);
    expect(screen.getByRole("button", { name: "Go to page 1" })).toBeInTheDocument();
  });

  it("jumps to the page when a thumbnail is clicked", async () => {
    const user = userEvent.setup();
    render(<CphPdfThumbnails />);
    await user.click(screen.getByRole("button", { name: "Go to page 1" }));
    expect(mocks.goTo).toHaveBeenCalledWith(1);
  });

  it("reveal follows the current page", () => {
    render(<CphPdfThumbnails />);
    expect(mocks.reveal).toHaveBeenCalledWith(1);
  });

  it("collapses to nothing when collapsed", () => {
    render(<CphPdfThumbnails collapsed />);
    expect(screen.queryByRole("button", { name: "Go to page 1" })).not.toBeInTheDocument();
  });
});
