import {
  encodePageKey,
  useAnnotation,
  useAnnotationEvent,
  usePageList,
  type PageRef,
} from "@embedpdf/react";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { toCphPdfAnnotation, type CphPdfPageFrame } from "./annotationMapper";
import {
  CphPdfAnnotationsContext,
  type CphPdfAnnotation,
  type CphPdfAnnotationAdapter,
  type CphPdfAnnotationAutoSave,
  type CphPdfAnnotationStatus,
  type CphPdfAnnotations,
} from "./annotationsContext";
import { usePdfViewer } from "./context";
import { InMemoryAdapter } from "./inMemoryAdapter";

const AUTO_SAVE_DEBOUNCE_MS = 1000;

/**
 * Shared default backend. Module-level so the fallback identity is stable
 * without a memo: a fresh instance per render would re-run the load effect
 * every render (the React Compiler is build-only here; dev and tests run
 * with it off).
 */
const DEFAULT_ADAPTER = new InMemoryAdapter();

export interface CphPdfAnnotationsProviderProps {
  /** Consumer-supplied persistence backend. Default: in-memory. */
  adapter?: CphPdfAnnotationAdapter | undefined;
  /**
   * Controlled escape hatch: fully own the annotation list. Omit to let the
   * provider own state (loaded from `adapter`, mutated via engine events).
   */
  annotations?: readonly CphPdfAnnotation[];
  /** Controlled: fired with the next list and dirty flag. */
  onAnnotationsChange?: (annotations: readonly CphPdfAnnotation[], dirty: boolean) => void;
  children?: ReactNode;
}

/**
 * Owns the annotation list for one open document. Loads via adapter on open,
 * tracks dirty state through engine mutation events, saves (manual/autosave),
 * rolls back to the last saved snapshot. Mounted by `CphPdfViewer` inside the
 * document scope.
 *
 * The engine list is the source of truth for engine-drawn annotations: after
 * the first engine event the list reflects the engine's `list()`. Annotations
 * loaded from the adapter persist through saves but are not re-imported into
 * the engine; full adapter→engine hydration is future work.
 */
export function CphPdfAnnotationsProvider({
  adapter,
  annotations: controlledAnnotations,
  onAnnotationsChange,
  children,
}: Readonly<CphPdfAnnotationsProviderProps>) {
  const { documentId } = usePdfViewer();
  const annotation = useAnnotation();
  const pages = usePageList();

  const resolvedAdapter: CphPdfAnnotationAdapter = adapter ?? DEFAULT_ADAPTER;
  const autoSave: CphPdfAnnotationAutoSave = resolvedAdapter.autoSave ?? "debounced";
  const [annotations, setAnnotations] = useState<readonly CphPdfAnnotation[]>([]);
  const [status, setStatus] = useState<CphPdfAnnotationStatus>("loading");
  const [dirty, setDirty] = useState(false);
  // Bumped on every engine mutation so the autosave timer re-arms from the
  // latest mutation instead of the first one while `dirty` stays true.
  const [mutationTick, setMutationTick] = useState(0);
  const savedRef = useRef<readonly CphPdfAnnotation[]>([]);
  const annotationsRef = useRef<readonly CphPdfAnnotation[]>([]);
  // The list the consumer sees: the controlled prop when controlled, else the
  // internal list. `save` persists this so a controlled list never diverges
  // from what reaches the adapter.
  const annotationsValueRef = useRef<readonly CphPdfAnnotation[]>([]);
  // Synchronous mirror of `mutationTick`: lets `save` detect a mutation that
  // lands while the awaited adapter save is in flight.
  const mutationTickRef = useRef(0);
  const saveRef = useRef<() => Promise<void>>(async () => {});
  const onAnnotationsChangeRef = useRef(onAnnotationsChange);

  // Keep the callback ref current without re-running the load/refresh effects.
  useEffect(() => {
    onAnnotationsChangeRef.current = onAnnotationsChange;
  }, [onAnnotationsChange]);

  const isControlled = controlledAnnotations !== undefined;
  const annotationsValue =
    isControlled && controlledAnnotations !== undefined ? controlledAnnotations : annotations;

  // Mirror internal state into a ref so `save` can read the latest list without
  // re-creating its callback (which would restart the autosave debounce).
  useEffect(() => {
    annotationsRef.current = annotations;
  }, [annotations]);

  // Mirror the consumer-visible list (`controlled` prop or internal state) so
  // `save` persists exactly what is rendered.
  useEffect(() => {
    annotationsValueRef.current = annotationsValue;
  }, [annotationsValue]);

  const pageFrameByKey = useMemo(() => {
    const map = new Map<string, CphPdfPageFrame>();
    for (const pageInfo of pages) {
      map.set(encodePageKey(pageInfo.ref), { index: pageInfo.index, height: pageInfo.size.height });
    }
    return map;
  }, [pages]);

  const resolvePage = useCallback(
    (page: PageRef): CphPdfPageFrame =>
      pageFrameByKey.get(encodePageKey(page)) ?? { index: 0, height: 0 },
    [pageFrameByKey],
  );

  const save = useCallback(async () => {
    if (documentId === null) return;
    const snapshot = isControlled ? annotationsValueRef.current : annotationsRef.current;
    const startTick = mutationTickRef.current;
    try {
      await resolvedAdapter.save(documentId, snapshot);
    } catch {
      // Deliberate no-op: keep `dirty` (and the "Unsaved changes." signal)
      // so the change is retried by the next save; rethrowing would leak an
      // unhandled rejection from the autosave timer.
      setDirty(true);
      return;
    }
    savedRef.current = snapshot;
    // A mutation that landed during the awaited save re-marked dirty (and
    // re-armed the autosave); only clear when nothing newer is pending.
    if (mutationTickRef.current === startTick) {
      setDirty(false);
    }
  }, [resolvedAdapter, documentId, isControlled]);

  // Keep the autosave timer's callback current without re-arming the timer.
  useEffect(() => {
    saveRef.current = save;
  }, [save]);

  // Load annotations for the open document; guards against a stale response
  // landing after the document changed or the provider unmounted.
  useEffect(() => {
    let cancelled = false;
    const apply = (list: readonly CphPdfAnnotation[]) => {
      savedRef.current = list;
      setAnnotations(list);
      setStatus("ready");
      setDirty(false);
      if (isControlled) onAnnotationsChangeRef.current?.(list, false);
    };
    if (documentId === null) {
      // Deferred off the effect body: state changes only from async or
      // timer completions, matching CphPdfViewer's open effect.
      const timer = setTimeout(() => {
        if (!cancelled) apply([]);
      }, 0);
      return () => {
        cancelled = true;
        clearTimeout(timer);
      };
    }
    const load = resolvedAdapter.load.bind(resolvedAdapter);
    load(documentId)
      .then((list) => {
        if (cancelled) return;
        apply(list);
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [resolvedAdapter, documentId, isControlled]);

  const refresh = useCallback(() => {
    const next = annotation.list().map((item) => toCphPdfAnnotation(item, resolvePage));
    mutationTickRef.current += 1;
    setDirty(true);
    setMutationTick((tick) => tick + 1);
    if (isControlled) onAnnotationsChangeRef.current?.(next, true);
    setAnnotations(next);
  }, [annotation, resolvePage, isControlled]);

  useAnnotationEvent(
    (capability) => capability.onCreated,
    () => {
      void refresh();
    },
  );
  useAnnotationEvent(
    (capability) => capability.onUpdated,
    () => {
      void refresh();
    },
  );
  useAnnotationEvent(
    (capability) => capability.onDeleted,
    () => {
      void refresh();
    },
  );

  const rollback = useCallback(() => {
    const restored = [...savedRef.current];
    mutationTickRef.current += 1;
    setDirty(false);
    setMutationTick((tick) => tick + 1);
    if (isControlled) {
      // The visible list is the consumer's; hand the restored snapshot back.
      onAnnotationsChangeRef.current?.(restored, false);
      return;
    }
    setAnnotations(restored);
  }, [isControlled]);

  useEffect(() => {
    if (!dirty || autoSave === "none" || autoSave === "manual") return;
    const timer = setTimeout(() => {
      void saveRef.current();
    }, AUTO_SAVE_DEBOUNCE_MS);
    return () => clearTimeout(timer);
    // `mutationTick` is an intentional extra dependency: it restarts the
    // debounce from the latest mutation while `dirty` stays true.
    // eslint-disable-next-line react/exhaustive-effect-dependencies -- see above
  }, [dirty, autoSave, mutationTick]);

  const value = useMemo<CphPdfAnnotations>(
    () => ({
      annotations: annotationsValue,
      status,
      dirty,
      save,
      rollback,
    }),
    [annotationsValue, status, dirty, save, rollback],
  );

  return (
    <CphPdfAnnotationsContext.Provider value={value}>{children}</CphPdfAnnotationsContext.Provider>
  );
}
