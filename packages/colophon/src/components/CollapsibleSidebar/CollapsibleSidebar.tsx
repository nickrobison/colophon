import { useState, type ReactNode } from "react";
import { Button, Disclosure, DisclosurePanel } from "react-aria-components";

import { CphIcon } from "../Icon/CphIcon";

export interface CphCollapsibleSidebarProps {
  /** Stable id; required when used with a DisclosureGroup. */
  id?: string;
  /** Header slot, rendered in the trigger and visible in both states. */
  header?: ReactNode;
  /** Right-aligned slot rendered in the trigger. */
  actions?: ReactNode;
  /** Content shown while expanded. */
  children?: ReactNode;
  /** Uncontrolled initial collapsed state. */
  defaultCollapsed?: boolean;
  /** Controlled collapsed state. */
  collapsed?: boolean;
  /** Called with the new collapsed state whenever it changes. */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Class name for the root element. */
  className?: string;
}

/** Collapsible sidebar: collapses to a rail when `collapsed` is true. */
export function CphCollapsibleSidebar({
  id,
  header,
  actions,
  children,
  defaultCollapsed = false,
  collapsed,
  onCollapsedChange,
  className = "",
}: Readonly<CphCollapsibleSidebarProps>) {
  // Stryker disable all
  const [internalCollapsed, setInternalCollapsed] = useState(defaultCollapsed);
  const isControlled = collapsed !== undefined;
  const isCollapsed = isControlled ? collapsed : internalCollapsed;

  const handleExpandedChange = (nextExpanded: boolean) => {
    if (!isControlled) {
      setInternalCollapsed(!nextExpanded);
    }
    onCollapsedChange?.(!nextExpanded);
  };

  const rootClassName = [
    "cph-collapsible-sidebar",
    ...(isCollapsed ? ["cph-collapsible-sidebar--collapsed"] : []),
    ...(className !== "" ? [className] : []),
  ].join(" ");

  return (
    <Disclosure
      className={rootClassName}
      {...(id !== undefined ? { id } : {})}
      isExpanded={!isCollapsed}
      onExpandedChange={handleExpandedChange}
    >
      <Button slot="trigger" className="cph-collapsible-sidebar__trigger">
        {header !== undefined && <span className="cph-collapsible-sidebar__header">{header}</span>}
        {actions !== undefined && (
          <span className="cph-collapsible-sidebar__actions">{actions}</span>
        )}
        <CphIcon name="chevron" size={14} />
      </Button>
      <DisclosurePanel className="cph-collapsible-sidebar__panel">{children}</DisclosurePanel>
    </Disclosure>
  );
  // Stryker restore all
}
