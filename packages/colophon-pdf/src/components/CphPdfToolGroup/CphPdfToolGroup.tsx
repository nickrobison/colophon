import { CphToggleButtonGroup, type CphToggleButtonOption } from "@nickrobison/colophon";

import { useCphPdfViewerPrefs, type CphPdfTool } from "../../pdf/viewerPrefsContext";

export interface CphPdfToolGroupProps {
  /**
   * Controlled active tool; omit for the context default (the interaction
   * plugin's active tool). `undefined` selects nothing.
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
 * Tool behavior itself (highlighting, commenting) lands in plans 08–09; this
 * delivers the switching mechanism only.
 */
export function CphPdfToolGroup({ tool, onToolChange, labels, className }: CphPdfToolGroupProps) {
  const { tool: contextTool, setTool } = useCphPdfViewerPrefs();
  const effectiveTool = tool !== undefined ? tool : contextTool;
  const selectedValue = effectiveTool ?? undefined;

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
      value={selectedValue}
      onChange={handleChange}
      orientation="horizontal"
      className={["cph-pdf-tool-group", className].filter(Boolean).join(" ")}
      options={options}
    />
  );
}
