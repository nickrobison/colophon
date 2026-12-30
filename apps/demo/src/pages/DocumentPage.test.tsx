import { CphProvider } from "@nickrobison/colophon";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { DocumentPage } from "./DocumentPage";

const mocks = vi.hoisted(() => {
  const listeners = new Set<() => void>();
  const state = {
    currentPageIndex: 0,
    pageCount: 3,
    zoomLevel: 1,
    viewRotation: 0,
    activeToolId: "pointer",
    flow: "paged",
  };
  const emit = () => {
    for (const listener of listeners) listener();
  };
  const update = (patch: Partial<typeof state>) => {
    Object.assign(state, patch);
    emit();
  };
  const stage = {
    goToPage: vi.fn((index: number) => {
      update({ currentPageIndex: Math.min(Math.max(index, 0), state.pageCount - 1) });
    }),
    getCurrentPageIndex: () => state.currentPageIndex,
    getZoomLevel: () => state.zoomLevel,
    zoomTo: vi.fn((zoom: number) => update({ zoomLevel: zoom })),
    zoomIn: vi.fn(() => update({ zoomLevel: state.zoomLevel * 1.25 })),
    zoomOut: vi.fn(() => update({ zoomLevel: state.zoomLevel / 1.25 })),
    getSettings: () => ({ flow: state.flow }),
    updateSettings: vi.fn((settings: { flow?: string }) => {
      if (settings.flow !== undefined) update({ flow: settings.flow });
    }),
    reveal: vi.fn(),
    setViewRotation: vi.fn((rotation: number) => update({ viewRotation: rotation })),
    rotateViewBy: vi.fn(),
  };
  return {
    state,
    stage,
    listenersSet: listeners,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    plugin: () => ({}),
    noop: () => {},
  };
});

vi.mock("@embedpdf/react", async () => {
  const { useSyncExternalStore } = await import("react");
  const openDocument = vi.fn(async () => ({
    document: {
      id: "doc-1",
      name: "the-shape-of-knowledge.pdf",
      status: "ready" as const,
      pageCount: 3,
      hasUnsavedChanges: false,
    },
  }));
  const documents = {
    open: openDocument,
    retry: openDocument,
    close: vi.fn(async () => undefined),
    getOrder: () => [] as string[],
    getActiveId: () => "doc-1",
  };
  const interaction = {
    hasTool: () => true,
    registerTool: () => () => {},
    activateTool: vi.fn(),
    getActiveToolId: () => mocks.state.activeToolId,
  };
  const annotations = {
    create: vi.fn(async () => ({ annotation: {} })),
    list: () => [],
    getStatus: () => "idle",
  };
  const search = {
    canSearch: () => true,
    search: vi.fn(async () => ({ status: "completed" as const })),
    clear: vi.fn(),
    nextHit: vi.fn(),
    previousHit: vi.fn(),
    goToHit: vi.fn(),
  };
  const outline = {
    ensureLoaded: vi.fn(),
    toggle: vi.fn(),
    activate: vi.fn(),
  };
  const comments = {
    reply: vi.fn(async () => ({})),
    setStatus: vi.fn(async () => undefined),
  };
  return {
    Viewer: ({ children }: { children?: ReactNode }) => children ?? null,
    DocumentScope: ({ children }: { children?: ReactNode }) => children ?? null,
    Stage: ({ children }: { children?: (page: { pageIndex: number }) => ReactNode }) =>
      children ? children({ pageIndex: mocks.state.currentPageIndex }) : null,
    RenderLayer: () => null,
    AnnotationLayer: () => null,
    SearchLayer: () => null,
    useDocuments: () => documents,
    isCancelled: () => false,
    useStage: () => mocks.stage,
    useStageState: (select?: (state: unknown) => unknown) =>
      useSyncExternalStore(mocks.subscribe, () => (select ? select(mocks.state) : mocks.state)),
    useInteraction: () => interaction,
    useInteractionState: (select?: (state: unknown) => unknown) =>
      useSyncExternalStore(mocks.subscribe, () => (select ? select(mocks.state) : mocks.state)),
    interactionPlugin: mocks.plugin,
    stagePlugin: mocks.plugin,
    renderPlugin: mocks.plugin,
    selectionPlugin: mocks.plugin,
    searchPlugin: mocks.plugin,
    outlinePlugin: mocks.plugin,
    annotationPlugin: mocks.plugin,
    useOutline: () => outline,
    useOutlineState: () => ({
      status: "ready",
      rows: [],
      current: null,
      selected: [],
      incomplete: false,
      canEdit: false,
    }),
    useSearch: () => search,
    useSearchHits: () => [],
    useSearchState: () => ({ status: "idle", activeHitIndex: -1, hitCount: 0 }),
    useComments: () => comments,
    useAnnotation: () => annotations,
    useCommentThreads: () => [],
    useAnnotationEvent: mocks.noop,
    usePageList: () => [],
    annotationKey: () => "annotation:1",
    encodePageKey: () => "page:1",
    createCapabilityToken: () => ({ id: "cph-pdf-thumbnails" }),
  };
});

function renderDocumentPage() {
  return render(
    <CphProvider>
      <DocumentPage />
    </CphProvider>,
  );
}

beforeEach(() => {
  Object.assign(mocks.state, {
    currentPageIndex: 0,
    pageCount: 3,
    zoomLevel: 1,
    viewRotation: 0,
    activeToolId: "pointer",
    flow: "paged",
  });
  mocks.stage.goToPage.mockClear();
  mocks.stage.zoomIn.mockClear();
  mocks.stage.zoomOut.mockClear();
});

describe("DocumentPage", () => {
  it("opens the document studio with page navigation and annotations tools", async () => {
    renderDocumentPage();

    const nav = await screen.findByRole("navigation", { name: "Page navigation" });
    expect(within(nav).getByRole("status")).toHaveTextContent("Page 1 of 3");
    expect(screen.getByRole("toolbar", { name: "Document toolbar" })).toBeVisible();
    expect(screen.getByRole("complementary", { name: "Document navigation" })).toBeVisible();
    expect(screen.getByRole("complementary", { name: "Comments" })).toBeVisible();
    expect(screen.getByText("The Shape of Knowledge.pdf")).toBeVisible();
  });

  it("moves between pages with the page navigation controls", async () => {
    const user = userEvent.setup();
    renderDocumentPage();

    const nav = await screen.findByRole("navigation", { name: "Page navigation" });
    const indicator = within(nav).getByRole("status");

    await user.click(within(nav).getByRole("button", { name: "Next page" }));
    await waitFor(() => expect(indicator).toHaveTextContent("Page 2 of 3"));
    expect(mocks.stage.goToPage).toHaveBeenLastCalledWith(1);

    await user.click(within(nav).getByRole("button", { name: "Previous page" }));
    await waitFor(() => expect(indicator).toHaveTextContent("Page 1 of 3"));
    expect(mocks.stage.goToPage).toHaveBeenLastCalledWith(0);
  });

  it("updates the zoom readout with the zoom controls", async () => {
    const user = userEvent.setup();
    renderDocumentPage();

    const zoomGroup = await screen.findByRole("group", { name: "Zoom" });
    const zoomStatus = within(zoomGroup).getByRole("status");
    expect(zoomStatus).toHaveTextContent("100%");

    await user.click(within(zoomGroup).getByRole("button", { name: "Zoom in" }));
    await waitFor(() => expect(zoomStatus).toHaveTextContent("125%"));
    expect(mocks.stage.zoomIn).toHaveBeenCalledOnce();

    await user.click(within(zoomGroup).getByRole("button", { name: "Zoom out" }));
    await waitFor(() => expect(zoomStatus).toHaveTextContent("100%"));
    expect(mocks.stage.zoomOut).toHaveBeenCalledOnce();
  });
});
