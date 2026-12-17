import { accessibilityDomain, coreDomain, interactionDomain } from "@nickrobison/colophon";
import {
  CphConfigProvider,
  type CphConfigDomain,
  type CphConfigRegistry,
} from "@nickrobison/colophon-config";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Component, useState, type ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { pdfDomain } from "../config/domains";
import { createMockStageState, type MockStageState } from "../test/mockViewer";
import { CphPdfViewerPrefsProvider } from "./viewerPrefs";
import { useCphPdfViewerPrefs, useCphPdfZoom } from "./viewerPrefsContext";

const mocks = vi.hoisted(() => {
  const stage = {
    getZoomLevel: vi.fn(() => 1),
    zoomTo: vi.fn(),
    zoomIn: vi.fn(),
    zoomOut: vi.fn(),
    zoomBy: vi.fn(),
  };
  const interaction = {
    hasTool: vi.fn<(id: string) => boolean>(),
    registerTool: vi.fn(() => () => {}),
    activateTool: vi.fn(),
    getActiveToolId: vi.fn(() => "pointer"),
  };
  return {
    stage,
    interaction,
    stageState: null as unknown as MockStageState,
    interactionState: { activeToolId: "pointer" as string | null, tools: [] as unknown[] },
  };
});

vi.mock("@embedpdf/react", async () => {
  const { embedPdfReactMock } = await import("../test/embedPdfReact");
  return embedPdfReactMock(mocks);
});

function PrefsProbe() {
  const { tool, canZoomIn, canZoomOut, setTool, setDensity, toggleTheme, zoomIn } =
    useCphPdfViewerPrefs();
  return (
    <div>
      <span data-testid="tool">{tool ?? "none"}</span>
      <span data-testid="can-in">{String(canZoomIn)}</span>
      <span data-testid="can-out">{String(canZoomOut)}</span>
      <button onClick={() => setTool("highlight")}>tool-highlight</button>
      <button onClick={() => setDensity("compact")}>density-compact</button>
      <button onClick={toggleTheme}>toggle-theme</button>
      <button onClick={zoomIn}>zoom-in</button>
    </div>
  );
}

function ZoomPrefsTree() {
  return (
    <CphPdfViewerPrefsProvider minZoom={0.75} maxZoom={1.5}>
      <PrefsProbe />
    </CphPdfViewerPrefsProvider>
  );
}

function ZoomControllerProbe() {
  const { zoom, setZoom, zoomIn, canZoomIn, canZoomOut } = useCphPdfZoom();
  return (
    <div>
      <span data-testid="zoom-level">{Math.round(zoom * 100)}%</span>
      <span data-testid="zoom-can-in">{String(canZoomIn)}</span>
      <span data-testid="zoom-can-out">{String(canZoomOut)}</span>
      <button onClick={() => setZoom(1.2)}>zoom-set</button>
      <button onClick={zoomIn}>zoom-step-in</button>
    </div>
  );
}

class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    return this.state.error ? <p>{this.state.error.message}</p> : this.props.children;
  }
}

function PrefsOutsideProbe() {
  useCphPdfViewerPrefs();
  return null;
}

function renderPrefs(overrides: Record<string, unknown> = {}) {
  const { container } = render(
    <CphPdfViewerPrefsProvider {...overrides}>
      <PrefsProbe />
    </CphPdfViewerPrefsProvider>,
  );
  return {
    shell: container.querySelector(".cph-pdf-viewer__shell"),
  };
}

beforeEach(() => {
  mocks.stageState = createMockStageState();
  mocks.interactionState.activeToolId = "pointer";
  mocks.stage.getZoomLevel.mockReset();
  mocks.stage.getZoomLevel.mockImplementation(() => mocks.stageState.zoomLevel);
  mocks.stage.zoomTo.mockClear();
  mocks.stage.zoomIn.mockClear();
  mocks.stage.zoomOut.mockClear();
  mocks.stage.zoomBy.mockClear();
  mocks.interaction.hasTool.mockReset();
  mocks.interaction.hasTool.mockReturnValue(true);
  mocks.interaction.registerTool.mockClear();
  mocks.interaction.activateTool.mockClear();
  mocks.interaction.getActiveToolId.mockClear();
  mocks.interaction.getActiveToolId.mockReturnValue("pointer");
});

describe("CphPdfViewerPrefsProvider", () => {
  it("applies the default density and theme to the shell", () => {
    const { shell } = renderPrefs();
    expect(shell).toHaveAttribute("data-density", "comfortable");
    expect(shell).toHaveAttribute("data-theme", "light");
  });

  it("throws when useCphPdfViewerPrefs is called outside a provider", () => {
    render(
      <ErrorBoundary>
        <PrefsOutsideProbe />
      </ErrorBoundary>,
    );

    expect(
      screen.getByText("useCphPdfViewerPrefs must be used inside <CphPdfViewer>."),
    ).toBeInTheDocument();
  });

  it("registers the comment placeholder only when the interaction plugin lacks it", () => {
    mocks.interaction.hasTool.mockImplementation((id) => id === "pointer");
    renderPrefs();
    expect(mocks.interaction.registerTool).toHaveBeenCalledWith({
      id: "comment",
      cursor: "pointer",
    });
    // The real highlight tool is registered by the annotation plugin itself;
    // the prefs provider no longer registers placeholder tools for it.
    expect(mocks.interaction.registerTool).not.toHaveBeenCalledWith({
      id: "highlight",
      cursor: "crosshair",
    });

    mocks.interaction.hasTool.mockReset();
    mocks.interaction.hasTool.mockReturnValue(true);
    mocks.interaction.registerTool.mockClear();
    renderPrefs();
    expect(mocks.interaction.registerTool).not.toHaveBeenCalled();
  });

  it("maps the interaction tool to the v1 tool and back", async () => {
    const user = userEvent.setup();
    renderPrefs();
    expect(screen.getByTestId("tool")).toHaveTextContent("read");

    await user.click(screen.getByText("tool-highlight"));
    expect(mocks.interaction.activateTool).toHaveBeenCalledWith("highlight");
  });

  it("keeps the current tool when the plugin set lacks the requested one", async () => {
    const user = userEvent.setup();
    mocks.interaction.hasTool.mockImplementation((id) => id !== "highlight");
    renderPrefs();
    expect(screen.getByTestId("tool")).toHaveTextContent("read");

    await user.click(screen.getByText("tool-highlight"));
    expect(mocks.interaction.activateTool).not.toHaveBeenCalled();
    expect(screen.getByTestId("tool")).toHaveTextContent("read");
  });

  it("reports null while a non-v1 tool is active", () => {
    mocks.interactionState.activeToolId = "zoom";
    renderPrefs();
    expect(screen.getByTestId("tool")).toHaveTextContent("none");
  });

  it("changes density through the context and updates the shell", async () => {
    const user = userEvent.setup();
    const { shell } = renderPrefs();

    await user.click(screen.getByText("density-compact"));
    expect(shell).toHaveAttribute("data-density", "compact");
  });

  it("toggles the theme and updates the shell", async () => {
    const user = userEvent.setup();
    const { shell } = renderPrefs();

    await user.click(screen.getByText("toggle-theme"));
    expect(shell).toHaveAttribute("data-theme", "dark");
  });

  it("lets controlled density/theme props win and reports changes", async () => {
    const user = userEvent.setup();
    const onDensityChange = vi.fn();
    const onThemeChange = vi.fn();
    const { shell } = renderPrefs({
      density: "compact",
      theme: "dark",
      onDensityChange,
      onThemeChange,
    });

    expect(shell).toHaveAttribute("data-density", "compact");
    expect(shell).toHaveAttribute("data-theme", "dark");

    await user.click(screen.getByText("density-compact"));
    expect(onDensityChange).toHaveBeenCalledWith("compact");
    expect(shell).toHaveAttribute("data-density", "compact"); // controlled: unchanged

    await user.click(screen.getByText("toggle-theme"));
    expect(onThemeChange).toHaveBeenCalledWith("light");
    expect(shell).toHaveAttribute("data-theme", "dark"); // controlled: unchanged
  });

  it("exposes zoom value, can-zoom flags, and delegates zoomIn to the stage", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<ZoomPrefsTree />);
    expect(screen.getByTestId("can-in")).toHaveTextContent("true");
    expect(screen.getByTestId("can-out")).toHaveTextContent("true");

    mocks.stageState.zoomLevel = 1.5;
    rerender(<ZoomPrefsTree />);
    expect(screen.getByTestId("can-in")).toHaveTextContent("false");
    expect(screen.getByTestId("can-out")).toHaveTextContent("true");

    await user.click(screen.getByText("zoom-in"));
    expect(mocks.stage.zoomIn).toHaveBeenCalled();
  });

  it("sets the zoom through the controller and delegates to the stage", async () => {
    const user = userEvent.setup();
    render(
      <CphPdfViewerPrefsProvider>
        <ZoomControllerProbe />
      </CphPdfViewerPrefsProvider>,
    );

    await user.click(screen.getByText("zoom-set"));
    expect(mocks.stage.zoomTo).toHaveBeenCalledWith(1.2);
    // The uncontrolled stage stays the source of truth.
    expect(screen.getByTestId("zoom-level")).toHaveTextContent("100%");
  });

  it("follows a controlled zoom prop and pushes it into the stage", async () => {
    const onZoomChange = vi.fn();
    const tree = (zoom: number) => (
      <CphPdfViewerPrefsProvider zoom={zoom} onZoomChange={onZoomChange}>
        <ZoomControllerProbe />
      </CphPdfViewerPrefsProvider>
    );

    const { rerender } = render(tree(1.5));
    expect(screen.getByTestId("zoom-level")).toHaveTextContent("150%");
    expect(mocks.stage.zoomTo).toHaveBeenCalledWith(1.5);
    // A controlled mount is not a user change.
    expect(onZoomChange).not.toHaveBeenCalled();

    mocks.stage.zoomTo.mockClear();
    rerender(tree(1.2));
    expect(mocks.stage.zoomTo).toHaveBeenCalledWith(1.2);
    // The prop echo is not reported back.
    expect(onZoomChange).not.toHaveBeenCalled();
  });

  it("reports stage-originated zoom changes and snaps back to the controlled prop", () => {
    const onZoomChange = vi.fn();
    const tree = () => (
      <CphPdfViewerPrefsProvider zoom={1.5} onZoomChange={onZoomChange}>
        <ZoomControllerProbe />
      </CphPdfViewerPrefsProvider>
    );

    const { rerender } = render(tree());
    mocks.stage.zoomTo.mockClear();

    // Pinch/scroll moved the stage away from the controlled level.
    mocks.stageState.zoomLevel = 1.25;
    rerender(tree());

    expect(onZoomChange).toHaveBeenCalledWith(1.25);
    expect(mocks.stage.zoomTo).toHaveBeenCalledWith(1.5);
    expect(screen.getByTestId("zoom-level")).toHaveTextContent("150%");
  });

  it("derives controlled zoom-in/out from the prop instead of moving the stage", async () => {
    const user = userEvent.setup();
    const onZoomChange = vi.fn();

    render(
      <CphPdfViewerPrefsProvider zoom={1} onZoomChange={onZoomChange}>
        <ZoomControllerProbe />
      </CphPdfViewerPrefsProvider>,
    );
    mocks.stage.zoomTo.mockClear();

    await user.click(screen.getByText("zoom-step-in"));
    expect(onZoomChange).toHaveBeenCalledWith(1.25);
    expect(mocks.stage.zoomIn).not.toHaveBeenCalled();
    expect(mocks.stage.zoomTo).not.toHaveBeenCalled();
  });

  it("setZoom reports through onZoomChange while controlled", async () => {
    const user = userEvent.setup();
    const onZoomChange = vi.fn();

    render(
      <CphPdfViewerPrefsProvider zoom={1} onZoomChange={onZoomChange} maxZoom={1.5}>
        <ZoomControllerProbe />
      </CphPdfViewerPrefsProvider>,
    );
    mocks.stage.zoomTo.mockClear();

    await user.click(screen.getByText("zoom-set"));
    expect(onZoomChange).toHaveBeenCalledWith(1.2);
    expect(mocks.stage.zoomTo).not.toHaveBeenCalled();
  });

  it("gates the can-zoom flags on the controlled value", () => {
    render(
      <CphPdfViewerPrefsProvider zoom={1.5} maxZoom={1.5} minZoom={0.75}>
        <ZoomControllerProbe />
      </CphPdfViewerPrefsProvider>,
    );

    expect(screen.getByTestId("zoom-can-in")).toHaveTextContent("false");
    expect(screen.getByTestId("zoom-can-out")).toHaveTextContent("true");
  });

  it("settles when the owner follows onZoomChange back into zoom", () => {
    // Live owner: onZoomChange feeds the zoom prop, like the README example.
    const reports: number[] = [];
    function LiveOwner() {
      const [zoom, setZoom] = useState(1);
      return (
        <CphPdfViewerPrefsProvider
          zoom={zoom}
          onZoomChange={(next) => {
            reports.push(next);
            setZoom(next);
          }}
        >
          <p data-testid="zoom-level">{Math.round(zoom * 100)}%</p>
        </CphPdfViewerPrefsProvider>
      );
    }

    const { rerender } = render(<LiveOwner />);

    // A pinch frame: the stage moves on its own, outside any control.
    mocks.stageState.zoomLevel = 1.25;
    rerender(<LiveOwner />);

    // The gesture is reported once; the stage is restored to the old prop,
    // then the owner's follow-up pushes the stage to the new prop. No loop.
    expect(reports).toEqual([1.25]);
    expect(mocks.stage.zoomTo).toHaveBeenLastCalledWith(1.25);
    expect(screen.getByTestId("zoom-level")).toHaveTextContent("125%");
  });
});

function ConfigProbe() {
  const { density, theme, minZoom, maxZoom } = useCphPdfViewerPrefs();
  return (
    <div>
      <span data-testid="density">{density}</span>
      <span data-testid="theme">{theme}</span>
      <span data-testid="min-zoom">{String(minZoom)}</span>
      <span data-testid="max-zoom">{String(maxZoom)}</span>
    </div>
  );
}

describe("CphPdfViewerPrefsProvider with a config provider", () => {
  it("uses the resolved pdf config values as defaults", () => {
    const domains: Record<keyof CphConfigRegistry, CphConfigDomain> = {
      core: coreDomain,
      accessibility: accessibilityDomain,
      interaction: interactionDomain,
      pdf: pdfDomain,
    };
    render(
      <CphConfigProvider
        domains={domains}
        config={{ pdf: { density: "compact", theme: "dark", minZoom: 0.5, maxZoom: 1.2 } }}
      >
        <CphPdfViewerPrefsProvider>
          <ConfigProbe />
        </CphPdfViewerPrefsProvider>
      </CphConfigProvider>,
    );
    expect(screen.getByTestId("density")).toHaveTextContent("compact");
    expect(screen.getByTestId("theme")).toHaveTextContent("dark");
    expect(screen.getByTestId("min-zoom")).toHaveTextContent("0.5");
    expect(screen.getByTestId("max-zoom")).toHaveTextContent("1.2");
  });

  it("explicit props win over the resolved config", () => {
    const domains: Record<keyof CphConfigRegistry, CphConfigDomain> = {
      core: coreDomain,
      accessibility: accessibilityDomain,
      interaction: interactionDomain,
      pdf: pdfDomain,
    };
    render(
      <CphConfigProvider
        domains={domains}
        config={{ pdf: { density: "compact", theme: "dark", minZoom: 0.5, maxZoom: 1.2 } }}
      >
        <CphPdfViewerPrefsProvider density="dense" theme="light" minZoom={0.9} maxZoom={1.4}>
          <ConfigProbe />
        </CphPdfViewerPrefsProvider>
      </CphConfigProvider>,
    );
    expect(screen.getByTestId("density")).toHaveTextContent("dense");
    expect(screen.getByTestId("theme")).toHaveTextContent("light");
    expect(screen.getByTestId("min-zoom")).toHaveTextContent("0.9");
    expect(screen.getByTestId("max-zoom")).toHaveTextContent("1.4");
  });
});
