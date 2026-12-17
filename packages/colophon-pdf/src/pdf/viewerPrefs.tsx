import {
  useInteraction,
  useInteractionState,
  useStage,
  useStageState,
  type Tool,
} from "@embedpdf/react";
import { useOptionalCphConfig } from "@nickrobison/colophon-config";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import {
  CphPdfViewerPrefsContext,
  TOOL_BY_ID,
  TOOL_IDS,
  type CphPdfDensityPreset,
  type CphPdfTheme,
  type CphPdfTool,
  type CphPdfViewerPrefs,
} from "./viewerPrefsContext";

export interface CphPdfViewerPrefsProviderProps {
  /**
   * Controlled density. While set, the shell's `data-density` follows this
   * value; pair with {@link CphPdfViewerPrefsProviderProps.onDensityChange}.
   * Omit for the uncontrolled default (`"comfortable"`).
   */
  density?: CphPdfDensityPreset;
  /** Controlled: fired with the new density when the user changes it. */
  onDensityChange?: (density: CphPdfDensityPreset) => void;
  /**
   * Controlled theme. While set, the shell's `data-theme` follows this value;
   * pair with {@link CphPdfViewerPrefsProviderProps.onThemeChange}. Omit for
   * the uncontrolled default (`"light"`).
   */
  theme?: CphPdfTheme;
  /** Controlled: fired with the new theme when the user toggles it. */
  onThemeChange?: (theme: CphPdfTheme) => void;
  /**
   * Controlled zoom as a factor (1 = 100%). While set, the stage follows this
   * value and `zoomIn`/`zoomOut` derive from it; pair with
   * {@link CphPdfViewerPrefsProviderProps.onZoomChange}. Omit for the
   * uncontrolled default, where the stage owns the zoom.
   */
  zoom?: number;
  /** Fired with the stage's new zoom (factor) whenever it changes after mount. */
  onZoomChange?: (zoom: number) => void;
  /** Zoom floor (factor) below which zoom-out is disabled. Default `0.75`. */
  minZoom?: number;
  /** Zoom ceiling (factor) at which zoom-in is disabled. Default `1.5`. */
  maxZoom?: number;
  children?: ReactNode;
}

export const DEFAULT_MIN_ZOOM = 0.75;
export const DEFAULT_MAX_ZOOM = 1.5;

/** Floating-point tolerance for comparing zoom factors. */
const ZOOM_EPSILON = 1e-4;

// EmbedPDF's round zoom levels (its internal ZOOM_STEPS, not exported): about
// 1.25×–1.5× apart, as in Acrobat and the browsers' PDF viewers. Controlled
// zoomIn/zoomOut need the next level without moving the stage first, so the
// ladder lives here rather than being duplicated at call sites.
const ZOOM_STEPS = [
  0.05,
  0.1,
  0.15,
  0.2,
  0.25,
  1 / 3,
  0.5,
  2 / 3,
  0.75,
  1,
  1.25,
  1.5,
  2,
  3,
  4,
  6,
  8,
  12,
  16,
  24,
  32,
  48,
  64,
] as const;

/** The top of the ladder. */
const MAX_ROUND_ZOOM = 64;

/** The smallest change a step makes: a level within 5% of a round level
 * steps past it, so 137% zooms in to 150%, not 100%. Mirrors EmbedPDF's
 * stepIn/stepOut (MIN_STEP = 1.05). */
const MIN_STEP = 1.05;

/** The next round level past `current`, or the ladder end when already there. */
function nextRoundZoom(current: number, direction: 1 | -1): number {
  if (direction === 1) {
    return ZOOM_STEPS.find((step) => step > current * MIN_STEP) ?? MAX_ROUND_ZOOM;
  }
  // Walk the ladder downwards in place; `toReversed` is ES2023 and the lib is
  // pinned to ES2022.
  for (let index = ZOOM_STEPS.length - 1; index >= 0; index -= 1) {
    const step = ZOOM_STEPS[index];
    if (step !== undefined && step < current / MIN_STEP) return step;
  }
  return 0.05;
}

function clampZoom(zoom: number, minZoom: number, maxZoom: number): number {
  return Math.min(Math.max(zoom, minZoom), maxZoom);
}

// v1 placeholder tool. The real highlight tool is registered by the annotation
// plugin itself (its markup bridge lights up on the `highlight` tool id), so
// only the comment tool lacks behavior yet (plans 09+ add it). Until then this
// bare tool makes the switcher's `activateTool()` call resolve (an unregistered
// id throws not-found).
const PLACEHOLDER_TOOLS: readonly Tool[] = [{ id: "comment", cursor: "pointer" }];

/**
 * Shares the toolbar state (tool, zoom, density, theme) with everything under
 * the document scope and applies `data-density`/`data-theme` to the viewer
 * shell — colophon's tokens respond to those attributes directly. Mounted by
 * `CphPdfViewer` inside the `DocumentScope`, so the stage and interaction
 * capabilities always resolve.
 */
export function CphPdfViewerPrefsProvider({
  density,
  onDensityChange,
  theme,
  onThemeChange,
  zoom,
  onZoomChange,
  minZoom,
  maxZoom,
  children,
}: Readonly<CphPdfViewerPrefsProviderProps>) {
  const config = useOptionalCphConfig();
  const stage = useStage();
  const interaction = useInteraction();
  const zoomLevel = useStageState((state) => state.zoomLevel);
  const activeToolId = useInteractionState((state) => state.activeToolId);

  // Density/theme are pure UI prefs — no document needed. The stage stays the
  // source of truth for zoom, and the interaction plugin for the active tool.
  const [internalDensity, setInternalDensity] = useState<CphPdfDensityPreset | null>(null);
  const [internalTheme, setInternalTheme] = useState<CphPdfTheme | null>(null);
  const configDensity = config?.pdf.density;
  const configTheme = config?.pdf.theme;
  // Precedence: explicit prop > in-app set > resolved config > builtin default.
  const effectiveDensity = density ?? internalDensity ?? configDensity ?? "comfortable";
  const effectiveTheme = theme ?? internalTheme ?? configTheme ?? "light";

  // Zoom bounds: explicit prop > resolved config > builtin defaults.
  const effectiveMinZoom = minZoom ?? config?.pdf.minZoom ?? DEFAULT_MIN_ZOOM;
  const effectiveMaxZoom = maxZoom ?? config?.pdf.maxZoom ?? DEFAULT_MAX_ZOOM;

  const setDensity = useCallback(
    (next: CphPdfDensityPreset) => {
      if (density === undefined) setInternalDensity(next);
      onDensityChange?.(next);
    },
    [density, onDensityChange],
  );

  const toggleTheme = useCallback(() => {
    const next: CphPdfTheme = effectiveTheme === "light" ? "dark" : "light";
    if (theme === undefined) setInternalTheme(next);
    onThemeChange?.(next);
  }, [effectiveTheme, theme, onThemeChange]);

  // Register the placeholder tools once per interaction capability (guarded by
  // hasTool so re-runs and later plans registering real tools are no-ops).
  useEffect(() => {
    const unsubscribers = PLACEHOLDER_TOOLS.filter((tool) => !interaction.hasTool(tool.id)).map(
      (tool) => interaction.registerTool(tool),
    );
    return () => {
      for (const unsubscribe of unsubscribers) unsubscribe();
    };
  }, [interaction]);

  const tool: CphPdfTool | null = activeToolId ? (TOOL_BY_ID[activeToolId] ?? null) : null;
  const setTool = useCallback(
    (next: CphPdfTool) => {
      const id = TOOL_IDS[next];
      if (interaction.getActiveToolId() === id) return;
      // A consumer's custom `plugins` set may not register the Colophon
      // tools; activating an unknown id throws, so keep the current tool
      // (the control snaps back to it through the context state).
      if (!interaction.hasTool(id)) return;
      interaction.activateTool(id);
    },
    [interaction],
  );

  // getZoomLevel() returns a factor (1 = 100%); components normalize for display.
  // Controlled: the stage follows the `zoom` prop; a stage-originated
  // divergence (pinch, wheel, fit) is reported to the owner and then
  // restored to the prop.
  const effectiveZoom = zoom ?? zoomLevel;

  // Push the controlled prop into the stage when the prop changes. The
  // first run adopts the stage's current value when it already matches, so
  // a mount at the prop's value is not pushed.
  const lastPushedZoom = useRef<number | null>(null);
  useEffect(() => {
    if (zoom === undefined) return;
    if (
      lastPushedZoom.current !== null &&
      Math.abs(lastPushedZoom.current - zoom) <= ZOOM_EPSILON
    ) {
      return;
    }
    if (lastPushedZoom.current === null && Math.abs(zoomLevel - zoom) <= ZOOM_EPSILON) {
      lastPushedZoom.current = zoom;
      return;
    }
    stage.zoomTo(zoom);
    lastPushedZoom.current = zoom;
  }, [zoom, zoomLevel, stage]);

  // Baseline for gesture detection in controlled mode.
  const lastStageZoom = useRef<number | null>(null);
  useEffect(() => {
    if (zoom === undefined) return;
    if (lastStageZoom.current === null) {
      // Baseline on the stage's current value; the push effect brings the
      // stage in line with the prop when the prop changed.
      lastStageZoom.current = zoomLevel;
      return;
    }
    if (Math.abs(zoomLevel - lastStageZoom.current) <= ZOOM_EPSILON) return;
    if (Math.abs(zoomLevel - zoom) <= ZOOM_EPSILON) {
      // The stage moved but the controlled value already matches (a push
      // echo); adopt the stage's value as the baseline.
      lastStageZoom.current = zoomLevel;
      return;
    }
    // The stage moved on its own (pinch, wheel, fit). Report the stage's
    // real value, then restore the stage to the controlled prop.
    onZoomChange?.(zoomLevel);
    stage.zoomTo(zoom);
    lastStageZoom.current = zoom;
  }, [zoom, zoomLevel, stage, onZoomChange]);

  // Report real stage changes (buttons, pinch, wheel, fit) to the owner.
  // In controlled mode the effect above reports gestures; this covers the
  // uncontrolled default, where the stage is the source of truth.
  const reportedZoom = useRef(zoomLevel);
  useEffect(() => {
    if (zoom !== undefined) return;
    if (Math.abs(zoomLevel - reportedZoom.current) <= ZOOM_EPSILON) return;
    reportedZoom.current = zoomLevel;
    onZoomChange?.(zoomLevel);
  }, [zoomLevel, zoom, onZoomChange]);

  const setZoom = useCallback(
    (next: number) => {
      if (zoom !== undefined) {
        onZoomChange?.(next);
        return;
      }
      stage.zoomTo(next);
    },
    [zoom, onZoomChange, stage],
  );

  const stepZoom = useCallback(
    (direction: 1 | -1) => {
      if (zoom !== undefined) {
        const next = clampZoom(nextRoundZoom(zoom, direction), effectiveMinZoom, effectiveMaxZoom);
        if (Math.abs(next - zoom) > ZOOM_EPSILON) onZoomChange?.(next);
        return;
      }
      if (direction === 1) stage.zoomIn();
      else stage.zoomOut();
    },
    [zoom, onZoomChange, effectiveMinZoom, effectiveMaxZoom, stage],
  );

  const zoomIn = useCallback(() => stepZoom(1), [stepZoom]);
  const zoomOut = useCallback(() => stepZoom(-1), [stepZoom]);
  const canZoomIn = effectiveZoom < effectiveMaxZoom;
  const canZoomOut = effectiveZoom > effectiveMinZoom;

  const value = useMemo<CphPdfViewerPrefs>(
    () => ({
      tool,
      setTool,
      zoom: effectiveZoom,
      setZoom,
      zoomIn,
      zoomOut,
      canZoomIn,
      canZoomOut,
      minZoom: effectiveMinZoom,
      maxZoom: effectiveMaxZoom,
      density: effectiveDensity,
      setDensity,
      theme: effectiveTheme,
      toggleTheme,
    }),
    [
      tool,
      setTool,
      effectiveZoom,
      setZoom,
      zoomIn,
      zoomOut,
      canZoomIn,
      canZoomOut,
      effectiveMinZoom,
      effectiveMaxZoom,
      effectiveDensity,
      setDensity,
      effectiveTheme,
      toggleTheme,
    ],
  );

  return (
    <CphPdfViewerPrefsContext.Provider value={value}>
      <div
        className="cph-pdf-viewer__shell"
        data-density={effectiveDensity}
        data-theme={effectiveTheme}
      >
        {children}
      </div>
    </CphPdfViewerPrefsContext.Provider>
  );
}
