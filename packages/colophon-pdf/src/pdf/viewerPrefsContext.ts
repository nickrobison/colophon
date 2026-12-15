import type { CphDensity } from "@nickrobison/colophon";
import { createContext, useContext, useMemo } from "react";

/** The v1 annotation tools (behavior itself lands in plans 08–09). */
export type CphPdfTool = "read" | "highlight" | "comment";
/** Density presets; the values colophon's tokens respond to via `data-density`. */
export type CphPdfDensityPreset = CphDensity;
export type CphPdfTheme = "light" | "dark";

/**
 * The single source of the v1 tool → interaction-plugin tool-id mapping. `read`
 * maps to the interaction plugin's built-in `pointer` tool (text selection +
 * link navigation). The `highlight` tool id is the annotation plugin's real
 * markup tool; the `comment` id is a bare placeholder until plan 09 adds the
 * comment behavior.
 */
export const TOOL_IDS: Record<CphPdfTool, string> = {
  read: "pointer",
  highlight: "highlight",
  comment: "comment",
};

/** Reverse mapping (derived, so tool ids live in exactly one place). */
export const TOOL_BY_ID: Record<string, CphPdfTool> = (
  Object.keys(TOOL_IDS) as CphPdfTool[]
).reduce(
  (acc, tool) => {
    acc[TOOL_IDS[tool]] = tool;
    return acc;
  },
  {} as Record<string, CphPdfTool>,
);

/** The shared toolbar state slice provided by {@link CphPdfViewerPrefsProvider}. */
export interface CphPdfViewerPrefs {
  /** Active v1 tool, or `null` while a non-v1 tool (e.g. the zoom box) is active. */
  tool: CphPdfTool | null;
  setTool: (tool: CphPdfTool) => void;
  /** Current zoom as a factor (1 = 100%). */
  zoom: number;
  /**
   * Set the zoom to a factor (1 = 100%). In controlled mode (a `zoom` prop on
   * `CphPdfViewer`) this reports through `onZoomChange`; otherwise it drives
   * the stage directly.
   */
  setZoom: (zoom: number) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  canZoomIn: boolean;
  canZoomOut: boolean;
  /** Zoom bounds (factors) used for the can-zoom flags. */
  minZoom: number;
  maxZoom: number;
  density: CphPdfDensityPreset;
  setDensity: (density: CphPdfDensityPreset) => void;
  theme: CphPdfTheme;
  toggleTheme: () => void;
}

export const CphPdfViewerPrefsContext = createContext<CphPdfViewerPrefs | null>(null);

/**
 * Reads the shared toolbar state. Throws when called outside a
 * {@link CphPdfViewer} (which always installs the provider when ready).
 */
export function useCphPdfViewerPrefs(): CphPdfViewerPrefs {
  const value = useContext(CphPdfViewerPrefsContext);
  if (value === null) {
    throw new Error("useCphPdfViewerPrefs must be used inside <CphPdfViewer>.");
  }
  return value;
}

/** The zoom slice returned by {@link useCphPdfZoom}. */
export interface CphPdfZoomController {
  /** Current zoom as a factor (1 = 100%), following a controlled `zoom` prop. */
  zoom: number;
  /** Set the zoom to a factor; reports through `onZoomChange` while controlled. */
  setZoom: (zoom: number) => void;
  /** Step to the next round level (controlled mode derives it from `zoom`). */
  zoomIn: () => void;
  /** Step to the previous round level. */
  zoomOut: () => void;
  canZoomIn: boolean;
  canZoomOut: boolean;
  /** Zoom bounds (factors) used for the can-zoom flags. */
  minZoom: number;
  maxZoom: number;
}

/**
 * Reports and changes the viewer's zoom. The controller form of
 * {@link useCphPdfViewerPrefs}, for an app-owned zoom toolbar: read `zoom`,
 * drive it with `setZoom`/`zoomIn`/`zoomOut`, and pass `zoom` +
 * `onZoomChange` to `CphPdfViewer` to persist the level.
 */
export function useCphPdfZoom(): CphPdfZoomController {
  const { zoom, setZoom, zoomIn, zoomOut, canZoomIn, canZoomOut, minZoom, maxZoom } =
    useCphPdfViewerPrefs();
  return useMemo(
    () => ({ zoom, setZoom, zoomIn, zoomOut, canZoomIn, canZoomOut, minZoom, maxZoom }),
    [zoom, setZoom, zoomIn, zoomOut, canZoomIn, canZoomOut, minZoom, maxZoom],
  );
}
