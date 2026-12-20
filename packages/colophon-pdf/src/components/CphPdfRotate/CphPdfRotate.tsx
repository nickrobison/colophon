import { useStage, useStageState } from "@embedpdf/react";
import { CphButton, composeClassName } from "@nickrobison/colophon";
import { RotateCcw, RotateCw } from "lucide-react";
import { useCallback, useEffect } from "react";

/** View rotation steps: 0 (upright), 90, 180, 270 — clockwise degrees. */
export type CphPdfRotation = 0 | 90 | 180 | 270;

export interface CphPdfRotateProps {
  /**
   * Controlled rotation (`0 | 90 | 180 | 270`). Omit for the uncontrolled
   * default, where the stage's view rotation drives the state.
   *
   * In controlled mode the stage follows this prop; the control takes
   * effect when the consumer handles `onRotationChange` and updates it.
   */
  rotation?: CphPdfRotation;
  /**
   * Controlled: fired with the new rotation whenever the user rotates.
   * In controlled mode this is required for the control to have an effect.
   */
  onRotationChange?: (rotation: CphPdfRotation) => void;
  className?: string;
  /**
   * Register the `R` (clockwise) / `Shift+R` (counter-clockwise) document
   * shortcuts. Default `true`; disable when another viewer or app owns the
   * plain `r` key.
   */
  keyboardShortcuts?: boolean;
}

function stepRotation(rotation: CphPdfRotation, delta: 1 | -1): CphPdfRotation {
  return ((((rotation + delta * 90) % 360) + 360) % 360) as CphPdfRotation;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT"
  );
}

/**
 * Rotate the view clockwise / counter-clockwise one quarter turn, with a
 * `R` (clockwise) / `Shift+R` (counter-clockwise) keyboard shortcut. The
 * rotation is a display setting on the stage's lens: render, annotation and
 * search layers live in the page's rotated content frame, so they rotate
 * with it without any coordinate work.
 */
export function CphPdfRotate({
  rotation,
  onRotationChange,
  className,
  keyboardShortcuts = true,
}: Readonly<CphPdfRotateProps>) {
  const stage = useStage();
  const stageRotation = useStageState((state) => state.viewRotation);
  const controlled = rotation !== undefined;
  const current = controlled ? rotation : stageRotation;

  const rotate = useCallback(
    (delta: 1 | -1) => {
      if (controlled) {
        const next = stepRotation(current, delta);
        onRotationChange?.(next);
        return;
      }
      // Uncontrolled: let the stage turn a quarter, so its state is the
      // source of truth (no stale `current`).
      stage.rotateViewBy(delta === 1 ? 90 : -90);
    },
    [current, controlled, onRotationChange, stage],
  );

  // Push a controlled rotation into the stage.
  useEffect(() => {
    if (controlled) stage.setViewRotation(rotation);
  }, [controlled, rotation, stage]);

  // `R` rotates clockwise; `Shift+R` counter-clockwise. Typing in a field,
  // a select, held repeats, and Ctrl/Meta/Alt combos are left alone.
  useEffect(() => {
    if (!keyboardShortcuts) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key.toLowerCase() !== "r") return;
      if (event.repeat) return;
      if (isEditableTarget(event.target)) return;
      rotate(event.shiftKey ? -1 : 1);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [rotate, keyboardShortcuts]);

  return (
    <div className={composeClassName("cph-pdf-rotate", className)}>
      <CphButton variant="nav" aria-label="Rotate counter-clockwise" onPress={() => rotate(-1)}>
        <RotateCcw size={16} aria-hidden={true} />
      </CphButton>
      <span className="cph-pdf-rotate__degrees" role="status" aria-live="polite">
        {current}°
      </span>
      <CphButton variant="nav" aria-label="Rotate clockwise" onPress={() => rotate(1)}>
        <RotateCw size={16} aria-hidden={true} />
      </CphButton>
    </div>
  );
}
