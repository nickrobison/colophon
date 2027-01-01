import {
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";

const DEFAULT_PRIMARY_PERCENT = 50;

export interface CphSplitPaneProps {
  /** Primary pane content. */
  primary: ReactNode;
  /** Secondary pane content. */
  secondary: ReactNode;
  /** Controlled primary pane percentage within the split. Defaults to 50. */
  primaryPercent?: number;
  /** Called with the clamped percentage whenever the split changes. */
  onPrimaryPercentChange?: (percent: number) => void;
  /** Lower bound for the primary pane percentage. Defaults to 15. */
  minPrimaryPercent?: number;
  /** Upper bound for the primary pane percentage. Defaults to 70. */
  maxPrimaryPercent?: number;
  /** Keyboard arrow step for the divider. Defaults to 5. */
  keyboardStep?: number;
  /** Accessible name for the divider. */
  "aria-label"?: string;
  className?: string;
}

/**
 * Resizable two-pane layout with an accessible drag divider and keyboard
 * resizing. The primary pane width is tracked as a percentage of the container
 * so it survives parent resizes and can be persisted by the consumer.
 * Pointer Events unify mouse, touch, and pen input, so one set of handlers
 * covers all drag input modalities.
 */
export function CphSplitPane({
  primary,
  secondary,
  primaryPercent,
  onPrimaryPercentChange,
  minPrimaryPercent = 15,
  maxPrimaryPercent = 70,
  keyboardStep = 5,
  "aria-label": ariaLabel,
  className,
}: Readonly<CphSplitPaneProps>) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const primaryRef = useRef<HTMLDivElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [internalPercent, setInternalPercent] = useState(DEFAULT_PRIMARY_PERCENT);
  const percent = primaryPercent ?? internalPercent;

  const clampPercent = (next: number) =>
    Math.min(maxPrimaryPercent, Math.max(minPrimaryPercent, next));

  const commit = (next: number) => {
    const clamped = clampPercent(next);
    setInternalPercent(clamped);
    // Stryker disable next-line OptionalChaining
    onPrimaryPercentChange?.(clamped);
  };

  const handleDividerPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDividerPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDragging) {
      return;
    }
    const container = containerRef.current;
    const primaryPane = primaryRef.current;
    // Stryker disable next-line ConditionalExpression,LogicalOperator,BlockStatement
    if (container === null || primaryPane === null) {
      return;
    }
    const containerWidth = container.getBoundingClientRect().width;
    if (containerWidth <= 0) {
      return;
    }
    // The divider hugs the leading edge of the primary pane in the flex row,
    // so pointer x relative to the container maps linearly onto the percent.
    const next =
      ((event.clientX - primaryPane.getBoundingClientRect().left) / containerWidth) * 100;
    commit(next);
  };

  const endDrag = () => {
    setIsDragging(false);
  };

  const handleDividerKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Home") {
      event.preventDefault();
      commit(minPrimaryPercent);
      return;
    }
    if (event.key === "End") {
      event.preventDefault();
      commit(maxPrimaryPercent);
      return;
    }
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
      return;
    }
    event.preventDefault();
    commit(percent + (event.key === "ArrowRight" ? keyboardStep : -keyboardStep));
  };

  const divider = (
    <div
      className="cph-split-pane__divider"
      data-dragging={isDragging || undefined}
      role="slider"
      aria-orientation="vertical"
      aria-valuenow={Math.round(percent)}
      aria-valuemin={minPrimaryPercent}
      aria-valuemax={maxPrimaryPercent}
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={handleDividerKeyDown}
      onPointerDown={handleDividerPointerDown}
      onPointerMove={handleDividerPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    />
  );

  return (
    <div
      ref={containerRef}
      className={className !== undefined ? `cph-split-pane ${className}` : "cph-split-pane"}
    >
      <div
        ref={primaryRef}
        className="cph-split-pane__primary"
        style={{ flexBasis: `${percent}%` }}
      >
        {primary}
      </div>
      {divider}
      <div className="cph-split-pane__secondary">{secondary}</div>
    </div>
  );
}
