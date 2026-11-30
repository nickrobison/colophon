import type { ReactElement, ReactNode } from "react";
import {
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  type Key,
  type TabsRenderProps,
} from "react-aria-components";

import { composeClassName } from "../../utils/composeClassName";

export interface CphTabItem {
  /** Stable identifier shared by the tab and its panel. */
  id: string;
  /** Accessible tab label. */
  label: string;
  /** Panel content rendered while this tab is selected. */
  content: ReactNode;
}

export interface CphTabsProps {
  /** Tabs to render; the first is selected when no value is provided. */
  tabs: readonly CphTabItem[];
  /** Controlled selected tab id. Omit for uncontrolled usage. */
  value?: string;
  /** Initial selected tab id for uncontrolled usage. Defaults to the first tab. */
  defaultValue?: string;
  /** Called with the selected tab id whenever the selection changes. */
  onChange?: (id: string) => void;
  /** Accessible name for the tab list. */
  "aria-label": string;
  className?: string;
}

export function CphTabs({
  tabs,
  value,
  defaultValue,
  onChange,
  className,
  "aria-label": ariaLabel,
}: CphTabsProps): ReactElement {
  return (
    <Tabs
      orientation="horizontal"
      {...(value !== undefined ? { selectedKey: value } : {})}
      {...(defaultValue !== undefined ? { defaultSelectedKey: defaultValue } : {})}
      onSelectionChange={(key: Key) => {
        if (typeof key === "string") onChange?.(key);
      }}
      className={composeClassName<TabsRenderProps>("cph-tabs", className)}
    >
      <TabList aria-label={ariaLabel} className="cph-tabs__list">
        {tabs.map((tab) => (
          <Tab key={tab.id} id={tab.id} className="cph-tabs__tab">
            {tab.label}
          </Tab>
        ))}
      </TabList>
      <TabPanels>
        {tabs.map((tab) => (
          <TabPanel key={tab.id} id={tab.id} className="cph-tabs__panel">
            {tab.content}
          </TabPanel>
        ))}
      </TabPanels>
    </Tabs>
  );
}
