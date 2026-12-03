import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { CphPdfStage } from "./CphPdfStage";

const mocks = vi.hoisted(() => ({
  stage: {
    getSettings: vi.fn(() => ({ flow: "paged" })),
    updateSettings: vi.fn(),
  },
}));

vi.mock("@embedpdf/react", () => ({
  Stage: ({ children }: { children?: (page: unknown) => ReactNode }) => (
    <div data-testid="stage">{children ? children({ page: {} }) : null}</div>
  ),
  RenderLayer: () => <div data-testid="render-layer" />,
  AnnotationLayer: () => <div data-testid="annotation-layer" />,
  SearchLayer: () => <div data-testid="search-layer" />,
  useStage: () => mocks.stage,
}));

beforeEach(() => {
  mocks.stage.getSettings.mockClear();
  mocks.stage.updateSettings.mockClear();
});

describe("CphPdfStage", () => {
  it("mounts the annotation layer by default", () => {
    render(<CphPdfStage />);

    expect(screen.getByTestId("render-layer")).toBeInTheDocument();
    expect(screen.getByTestId("annotation-layer")).toBeInTheDocument();
    expect(screen.getByTestId("search-layer")).toBeInTheDocument();
  });

  it("omits the annotation layer when disabled", () => {
    render(<CphPdfStage annotationLayer={false} />);

    expect(screen.queryByTestId("annotation-layer")).not.toBeInTheDocument();
    expect(screen.getByTestId("render-layer")).toBeInTheDocument();
  });

  it("omits the search layer when disabled", () => {
    render(<CphPdfStage searchHighlights={false} />);

    expect(screen.queryByTestId("search-layer")).not.toBeInTheDocument();
    expect(screen.getByTestId("annotation-layer")).toBeInTheDocument();
  });
});
