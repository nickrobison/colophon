import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import type { Placement } from "react-aria-components";

import { CphButton } from "../Button/CphButton";
import { CphTooltip } from "./CphTooltip";

export interface TooltipTestProps {
  content?: ReactNode;
  placement?: Placement;
  className?: string;
  delay?: number;
}

// Shared test render: an icon-only trigger so hover/focus interactions are
// exercised without depending on visible text.
export function renderTooltip(props: TooltipTestProps = {}) {
  const { content = "Open the graph explorer", ...rest } = props;
  render(
    <CphTooltip content={content} {...rest}>
      <CphButton variant="icon" aria-label="Graph explorer">
        <span aria-hidden>◎</span>
      </CphButton>
    </CphTooltip>,
  );
  // Stryker disable next-line ObjectLiteral
  return screen.getByRole("button", { name: "Graph explorer" });
}
