import type { ReactNode } from "react";
import { Tooltip as RACTooltip, TooltipTrigger, type Placement } from "react-aria-components";

export interface CphTooltipProps {
  /** Non-interactive description shown in the bubble. */
  content: ReactNode;
  /** Delay before the tooltip opens, in milliseconds. Defaults to `300`. */
  delay?: number;
  /** Anchor edge relative to the trigger. Defaults to `"top"`. */
  placement?: Placement;
  /** Trigger element. Must be a React Aria focusable component, e.g. `CphButton`. */
  children: ReactNode;
  className?: string;
}

/**
 * Non-modal tooltip bubble for describing a trigger element. Built on React Aria
 * `TooltipTrigger` / `Tooltip`: hover and keyboard focus open the tooltip,
 * hover-out and Escape dismiss it, and the trigger is linked to the bubble via
 * `aria-describedby` only while it is open. The trigger must be a React Aria
 * focusable component such as `CphButton` so it receives the trigger handlers.
 */
export function CphTooltip({
  content,
  delay = 300,
  placement = "top",
  children,
  className = "",
}: Readonly<CphTooltipProps>) {
  return (
    <TooltipTrigger delay={delay}>
      {children}
      <RACTooltip placement={placement} className={`cph-tooltip ${className}`.trim()}>
        {content}
      </RACTooltip>
    </TooltipTrigger>
  );
}
