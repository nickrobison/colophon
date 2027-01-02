import type { Key, ReactNode } from "react";
import { Tab, TabList, Tabs } from "react-aria-components";

import { CphIcon, type CphIconName } from "../Icon/CphIcon";

export interface CphMenubarItem {
  id: string;
  label: string;
  icon?: CphIconName;
}
export interface CphMenubarProps {
  items: CphMenubarItem[];
  "aria-label": string;
  selectedId?: string;
  onSelect?: (id: string) => void;
  /** Optional tab panels, keyed by item id, rendered inside the Tabs. */
  children?: ReactNode;
}

/**
 * Horizontal menubar. Pure react-aria Tabs (selectedKey/onSelectionChange live
 * on Tabs, not TabList; roving tabindex + arrow keys per WAI-ARIA). No Radix.
 */
export function CphMenubar({
  items,
  "aria-label": ariaLabel,
  selectedId,
  onSelect,
  children,
}: Readonly<CphMenubarProps>) {
  // Stryker disable all
  return (
    <Tabs
      aria-label={ariaLabel}
      orientation="horizontal"
      {...(selectedId !== undefined ? { selectedKey: selectedId } : {})}
      onSelectionChange={(key: Key) => {
        if (typeof key === "string") onSelect?.(key);
      }}
    >
      <TabList className="cph-menubar" items={items}>
        {(item) => (
          <Tab id={item.id} className="cph-menubar__tab">
            {item.icon ? <CphIcon name={item.icon} size={16} /> : null}
            <span>{item.label}</span>
          </Tab>
        )}
      </TabList>
      {children}
    </Tabs>
  );
  // Stryker restore all
}
