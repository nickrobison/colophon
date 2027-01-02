import type { ReactNode } from "react";
import { Button, Disclosure, DisclosurePanel } from "react-aria-components";

import { CphIcon } from "../Icon/CphIcon";

export interface CphDisclosureProps {
  /** Trigger label. */
  title: string;
  /** Uncontrolled initial expanded state. Ignored when used inside CphAccordion. */
  defaultExpanded?: boolean;
  /** Controlled expanded state. Ignored when used inside CphAccordion. */
  isExpanded?: boolean;
  /** Called when the expanded state changes. */
  onExpandedChange?: (expanded: boolean) => void;
  /** Right-aligned slot: badges, counts. */
  meta?: ReactNode;
  /** DisclosurePanel content. */
  children: ReactNode;
  /** Class name for the root element. */
  className?: string;
  /** Stable id; required when used with CphAccordion initial/controlled keys. */
  id?: string;
}

/** Collapsible section with a trigger button and panel content. */
export function CphDisclosure({
  title,
  defaultExpanded = false,
  isExpanded,
  onExpandedChange,
  meta,
  children,
  className = "",
  id,
}: Readonly<CphDisclosureProps>) {
  // Stryker disable all
  const rootClassName = className ? `cph-disclosure ${className}` : "cph-disclosure";
  // Stryker disable next-line ConditionalExpression
  const disclosureId = id !== undefined ? { id } : {};
  // Stryker disable next-line ConditionalExpression
  const disclosureExpanded = isExpanded !== undefined ? { isExpanded } : { defaultExpanded };
  // Stryker disable next-line ConditionalExpression
  const disclosureOnChange = onExpandedChange !== undefined ? { onExpandedChange } : {};
  return (
    <Disclosure
      className={rootClassName}
      {...disclosureId}
      {...disclosureExpanded}
      {...disclosureOnChange}
    >
      <Button slot="trigger" className="cph-disclosure__trigger">
        <span className="cph-disclosure__title">{title}</span>
        {meta !== undefined && <span className="cph-disclosure__meta">{meta}</span>}
        <CphIcon name="chevron" size={14} />
      </Button>
      <DisclosurePanel className="cph-disclosure__panel">{children}</DisclosurePanel>
    </Disclosure>
  );
  // Stryker restore all
}
