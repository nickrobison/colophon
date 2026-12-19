import {
  CphToggleButtonGroup,
  type CphToggleButtonOption,
  composeClassName,
} from "@nickrobison/colophon";

import { useCphPdfViewerPrefs, type CphPdfTool } from "../../pdf/viewerPrefsContext";

export interface CphPdfToolGroupProps {
  /**
   * Controlled active tool; omit for the context default (the interaction
   * plugin's active tool). `null` selects nothing.
   */
  tool?: CphPdfTool | null;
  /** Controlled: fired when the user activates a tool. */
  onToolChange?: (tool: CphPdfTool) => void;
  /** Override the button labels (defaults: Read / Highlight / Comment). */
  labels?: Partial<Record<CphPdfTool, string>>;
  className?: string;
}

const DEFAULT_LABELS: Record<CphPdfTool, string> = {
  read: "Read",
  highlight: "Highlight",
  comment: "Comment",
};

/**
 * Single-select read/highlight/comment switcher. Drives the interaction
 * plugin's active tool; arrow keys move the selection and Enter/Space
 * activates — both come from RAC's `ToggleButtonGroup` via the shared
 * {@link CphToggleButtonGroup} primitive. With `selectionMode="single"`
 * RAC renders a radiogroup of radios (`aria-checked`,
 * `[data-selected]`), the ARIA pattern for mutually-exclusive single
 * selection — not `aria-pressed` toggle buttons — so the CSS targets
 * `[aria-checked]`.
 * The `highlight` tool drives EmbedPDF's annotation markup bridge (text
 * selection → highlight); comment behavior lands later. Read stays the
 * selection/copy tool and never annotates.
 */
export function CphPdfToolGroup({
  tool,
  onToolChange,
  labels,
  className,
}: Readonly<CphPdfToolGroupProps>) {
  const { tool: contextTool, setTool } = useCphPdfViewerPrefs();
  const effectiveTool = tool !== undefined ? tool : contextTool;

  const handleChange = (next: CphPdfTool) => {
    setTool(next);
    onToolChange?.(next);
  };

  const options: readonly CphToggleButtonOption<CphPdfTool>[] = (
    Object.keys(DEFAULT_LABELS) as CphPdfTool[]
  ).map((value) => ({
    value,
    label: labels?.[value] ?? DEFAULT_LABELS[value],
    className: "cph-pdf-tool-group__tool",
  }));

  return (
    <CphToggleButtonGroup<CphPdfTool>
      label="Tools"
      value={effectiveTool}
      onChange={handleChange}
      orientation="horizontal"
      className={composeClassName("cph-pdf-tool-group", className)}
      options={options}
    />
  );
}
