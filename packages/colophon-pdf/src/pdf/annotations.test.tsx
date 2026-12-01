import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { MockPdfProvider } from "../test/MockPdfProvider";
import { toCphPdfAnnotation } from "./annotationMapper";
import { CphPdfAnnotationsProvider } from "./annotations";
import {
  useCphPdfAnnotations,
  type CphPdfAnnotation,
  type CphPdfAnnotationAdapter,
} from "./annotationsContext";

/** The page ref the mocked engine uses for its only page. */
const enginePage = { kind: "objectNumber", objectNumber: 11 } as const;
/** The ref of the one engine annotation in the default list. */
const engineRef = { kind: "objectNumber", objectNumber: 42, page: enginePage } as const;

/** An engine-shaped annotation, as `useAnnotation().list()` returns. */
const engineAnnotation = {
  subtype: "highlight",
  ref: engineRef,
  page: enginePage,
  contents: "Hello",
  color: "#f4ded1",
  rect: { left: 10, bottom: 20, right: 60, top: 30 },
};

/** What the adapter round-trips: the stable Colophon shape. */
const loadedAnnotation: CphPdfAnnotation = {
  id: "annot-1",
  kind: "highlight",
  page: 0,
  rect: { x: 0, y: 0, width: 10, height: 5 },
  text: null,
  color: "#f4ded1",
};

const mocks = vi.hoisted(() => ({
  annotationCapability: { list: vi.fn((): readonly unknown[] => []) },
  handlers: {} as Record<string, (event: unknown) => void>,
  nextKey: { current: 0 },
}));

vi.mock("@embedpdf/react", () => ({
  useAnnotation: () => mocks.annotationCapability,
  useAnnotationEvent: (_select: unknown, handler: (event: unknown) => void) => {
    const key = `h${mocks.nextKey.current}`;
    mocks.nextKey.current += 1;
    mocks.handlers[key] = handler;
    return () => {
      delete mocks.handlers[key];
    };
  },
  usePageList: () => [{ ref: enginePage, index: 2, size: { width: 612, height: 792 } }],
  annotationKey: (ref: { kind: string; objectNumber?: number; baseIndex?: number }) =>
    ref.kind === "objectNumber" ? `obj:${ref.objectNumber}` : `base:11:${ref.baseIndex}`,
  encodePageKey: (ref: { kind: string; objectNumber?: number }) =>
    ref.kind === "objectNumber" ? `obj:${ref.objectNumber}` : "?",
}));

function AnnotationsProbe() {
  const ctx = useCphPdfAnnotations();
  return (
    <div>
      <p data-testid="annotations">{ctx.annotations.map((a) => a.id).join(",")}</p>
      <p data-testid="pages">{ctx.annotations.map((a) => String(a.page)).join(",")}</p>
      <p data-testid="status">{ctx.status}</p>
      <p data-testid="dirty">{String(ctx.dirty)}</p>
      <button type="button" onClick={() => void ctx.save()}>
        save
      </button>
      <button type="button" onClick={() => ctx.rollback()}>
        rollback
      </button>
    </div>
  );
}

function renderAnnotations(
  adapter: CphPdfAnnotationAdapter,
  props: {
    annotations?: readonly CphPdfAnnotation[];
    onAnnotationsChange?: (list: readonly CphPdfAnnotation[], dirty: boolean) => void;
  } = {},
) {
  const ui: ReactNode = <AnnotationsProbe />;
  return render(
    <MockPdfProvider>
      <CphPdfAnnotationsProvider
        adapter={adapter}
        {...(props.annotations === undefined ? {} : { annotations: props.annotations })}
        {...(props.onAnnotationsChange === undefined
          ? {}
          : { onAnnotationsChange: props.onAnnotationsChange })}
      >
        {ui}
      </CphPdfAnnotationsProvider>
    </MockPdfProvider>,
  );
}

function firstHandler() {
  const key = Object.keys(mocks.handlers)[0];
  if (!key) throw new Error("no annotation event handler registered");
  const handler = mocks.handlers[key];
  if (!handler) throw new Error("no annotation event handler registered");
  return handler;
}

function inMemoryAdapter(autoSave?: CphPdfAnnotationAdapter["autoSave"]): CphPdfAnnotationAdapter {
  return {
    load: vi.fn(async () => [loadedAnnotation]),
    save: vi.fn(async () => {}),
    ...(autoSave === undefined ? {} : { autoSave }),
  };
}

/** Resolves the mocked engine page: display index 2, US Letter height. */
const resolveEnginePage = (page: unknown) =>
  page === enginePage ? { index: 2, height: 792 } : { index: 0, height: 0 };

describe("toCphPdfAnnotation", () => {
  it("maps the engine shape with a stable id, kind, page, and rect", () => {
    const mapped = toCphPdfAnnotation(engineAnnotation, resolveEnginePage);
    expect(mapped).toEqual({
      id: "obj:42",
      kind: "highlight",
      page: 2,
      text: "Hello",
      color: "#f4ded1",
      // File-space y-up rect -> x/y at the lower-left corner.
      rect: { x: 10, y: 20, width: 50, height: 10 },
    });
  });

  it("flips a page-space top-left box onto the y-up frame", () => {
    const mapped = toCphPdfAnnotation(
      {
        ...engineAnnotation,
        subtype: "caret",
        rect: { x: 10, y: 20, width: 30, height: 40 },
      },
      resolveEnginePage,
    );
    expect(mapped.rect).toEqual({ x: 10, y: 732, width: 30, height: 40 });
  });

  it("keys baseIndex refs by page position", () => {
    const mapped = toCphPdfAnnotation(
      {
        ...engineAnnotation,
        ref: { kind: "baseIndex", page: enginePage, baseIndex: 3 },
      },
      resolveEnginePage,
    );
    expect(mapped.id).toMatch(/^base:/);
  });

  it("falls back to null text and page 0 for kinds without the optional fields", () => {
    const mapped = toCphPdfAnnotation(
      { subtype: "link", ref: engineRef, page: { kind: "objectNumber", objectNumber: 99 } },
      resolveEnginePage,
    );
    expect(mapped.id).toBe("obj:42");
    expect(mapped.kind).toBe("link");
    expect(mapped.page).toBe(0);
    expect(mapped.text).toBeNull();
    expect(mapped.color).toBeNull();
    expect(mapped.rect).toBeUndefined();
  });
});

describe("CphPdfAnnotationsProvider", () => {
  beforeEach(() => {
    mocks.annotationCapability.list.mockReset();
    mocks.annotationCapability.list.mockReturnValue([engineAnnotation]);
    mocks.nextKey.current = 0;
    for (const key of Object.keys(mocks.handlers)) delete mocks.handlers[key];
  });

  // Failure-safe: a test that throws mid-way must not leave fake timers
  // running for the next one.
  afterEach(() => {
    vi.useRealTimers();
  });

  it("loads annotations from the adapter on mount", async () => {
    const adapter = inMemoryAdapter();

    renderAnnotations(adapter);

    await waitFor(() => expect(screen.getByTestId("status")).toHaveTextContent("ready"));
    expect(screen.getByTestId("annotations")).toHaveTextContent("annot-1");
    expect(adapter.load).toHaveBeenCalledWith("doc-1");
  });

  it("maps engine mutations onto the stable shape with resolved pages", async () => {
    const adapter = inMemoryAdapter();

    renderAnnotations(adapter);
    await screen.findByTestId("status");

    act(() => {
      firstHandler()({ type: "created" });
    });
    await waitFor(() => expect(screen.getByTestId("dirty")).toHaveTextContent("true"));
    expect(screen.getByTestId("annotations")).toHaveTextContent("obj:42");
    expect(screen.getByTestId("pages")).toHaveTextContent("2");
  });

  it("sets status to error when the adapter load rejects", async () => {
    const adapter: CphPdfAnnotationAdapter = {
      load: vi.fn(async () => {
        throw new Error("boom");
      }),
      save: vi.fn(async () => {}),
    };

    renderAnnotations(adapter);

    await waitFor(() => expect(screen.getByTestId("status")).toHaveTextContent("error"));
  });

  it("saves through the adapter and clears dirty", async () => {
    const adapter = inMemoryAdapter();

    renderAnnotations(adapter);
    await screen.findByTestId("status");

    act(() => {
      firstHandler()({ type: "created" });
    });
    await waitFor(() => expect(screen.getByTestId("dirty")).toHaveTextContent("true"));

    fireEvent.click(screen.getByText("save"));
    await waitFor(() => expect(adapter.save).toHaveBeenCalled());
    await waitFor(() => expect(screen.getByTestId("dirty")).toHaveTextContent("false"));
  });

  it("keeps the unsaved marker when the adapter save rejects", async () => {
    const adapter: CphPdfAnnotationAdapter = {
      load: vi.fn(async () => [loadedAnnotation]),
      save: vi.fn(async () => {
        throw new Error("offline");
      }),
    };

    renderAnnotations(adapter);
    await screen.findByTestId("status");

    act(() => {
      firstHandler()({ type: "created" });
    });
    await waitFor(() => expect(screen.getByTestId("dirty")).toHaveTextContent("true"));

    fireEvent.click(screen.getByText("save"));
    await waitFor(() => expect(adapter.save).toHaveBeenCalled());
    await waitFor(() => expect(screen.getByTestId("status")).toHaveTextContent("ready"));
    await waitFor(() => {
      expect(screen.getByTestId("dirty")).toHaveTextContent("true");
    });
  });

  it("rolls back to the last saved snapshot", async () => {
    const adapter = inMemoryAdapter();

    renderAnnotations(adapter);
    await screen.findByTestId("status");

    mocks.annotationCapability.list.mockReturnValue([]);
    act(() => {
      firstHandler()({ type: "deleted" });
    });
    await waitFor(() => expect(screen.getByTestId("dirty")).toHaveTextContent("true"));
    expect(screen.getByTestId("annotations")).toHaveTextContent("");

    fireEvent.click(screen.getByText("rollback"));
    await waitFor(() => expect(screen.getByTestId("annotations")).toHaveTextContent("annot-1"));
    await waitFor(() => expect(screen.getByTestId("dirty")).toHaveTextContent("false"));
  });

  it("autosaves debounced after a mutation", async () => {
    const adapter = inMemoryAdapter();

    renderAnnotations(adapter);
    await waitFor(() => expect(screen.getByTestId("status")).toHaveTextContent("ready"));

    vi.useFakeTimers();
    act(() => {
      firstHandler()({ type: "created" });
    });
    expect(screen.getByTestId("dirty")).toHaveTextContent("true");

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });
    expect(adapter.save).toHaveBeenCalled();
    expect(screen.getByTestId("dirty")).toHaveTextContent("false");

    vi.useRealTimers();
  });

  it("re-arms the autosave timer from the latest mutation", async () => {
    const adapter = inMemoryAdapter();

    renderAnnotations(adapter);
    await waitFor(() => expect(screen.getByTestId("status")).toHaveTextContent("ready"));

    vi.useFakeTimers();
    act(() => {
      firstHandler()({ type: "created" });
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(800);
    });
    // A second mutation inside the window restarts the 1s timer.
    act(() => {
      firstHandler()({ type: "updated" });
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(200);
    });
    expect(adapter.save).not.toHaveBeenCalled();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(800);
    });
    expect(adapter.save).toHaveBeenCalledTimes(1);

    vi.useRealTimers();
  });

  it.each(["manual", "none"] as const)("does not autosave with autoSave %s", async (autoSave) => {
    const adapter = inMemoryAdapter(autoSave);

    renderAnnotations(adapter);
    await waitFor(() => expect(screen.getByTestId("status")).toHaveTextContent("ready"));

    vi.useFakeTimers();
    act(() => {
      firstHandler()({ type: "created" });
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000);
    });
    expect(adapter.save).not.toHaveBeenCalled();
    expect(screen.getByTestId("dirty")).toHaveTextContent("true");

    vi.useRealTimers();
  });

  it("saves the controlled list, not the internal mirror", async () => {
    const adapter = inMemoryAdapter();
    const controlled: CphPdfAnnotation[] = [
      { id: "controlled-1", kind: "highlight", page: 1, text: null, color: null },
    ];

    renderAnnotations(adapter, { annotations: controlled });
    await screen.findByTestId("status");

    fireEvent.click(screen.getByText("save"));
    await waitFor(() => expect(adapter.save).toHaveBeenCalledWith("doc-1", controlled));
  });

  it("notifies the controlled consumer when a rollback restores the snapshot", async () => {
    const adapter = inMemoryAdapter();
    const onAnnotationsChange = vi.fn();

    renderAnnotations(adapter, { annotations: [loadedAnnotation], onAnnotationsChange });
    await screen.findByTestId("status");

    mocks.annotationCapability.list.mockReturnValue([]);
    act(() => {
      firstHandler()({ type: "deleted" });
    });
    await waitFor(() => expect(onAnnotationsChange).toHaveBeenCalledWith([], true));

    fireEvent.click(screen.getByText("rollback"));
    await waitFor(() =>
      expect(onAnnotationsChange).toHaveBeenCalledWith([loadedAnnotation], false),
    );
  });
});
