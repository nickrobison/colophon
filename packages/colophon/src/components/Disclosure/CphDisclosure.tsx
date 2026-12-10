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
  const rootClassName = className ? `cph-disclosure ${className}` : "cph-disclosure";
  return (
    <Disclosure
      className={rootClassName}
      {...(id !== undefined ? { id } : {})}
      {...(isExpanded !== undefined ? { isExpanded } : { defaultExpanded })}
      {...(onExpandedChange !== undefined ? { onExpandedChange } : {})}
    >
      <Button slot="trigger" className="cph-disclosure__trigger">
        <span className="cph-disclosure__title">{title}</span>
        {meta !== undefined && <span className="cph-disclosure__meta">{meta}</span>}
        <CphIcon name="chevron" size={14} />
      </Button>
      <DisclosurePanel className="cph-disclosure__panel">{children}</DisclosurePanel>
    </Disclosure>
  );
}
