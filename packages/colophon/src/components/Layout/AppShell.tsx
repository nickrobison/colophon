import type { ReactNode } from "react";

import { CphBottomNav, type CphBottomNavProps } from "../Nav/BottomNav";
import { CphSidebar, type CphSidebarProps } from "../Nav/Sidebar";
import { CphTopBar } from "../Nav/TopBar";

export interface CphAppShellProps {
  /** Pass the sidebar config and it renders inside the graphite rail. */
  sidebar?: CphSidebarProps;
  /** Pass the nav items and it renders the mobile bottom bar. */
  bottomNav?: Omit<CphBottomNavProps, "aria-label">;
  header?: ReactNode;
  topBarLeading?: ReactNode;
  topBarActions?: ReactNode;
  children: ReactNode;
}

/**
 * Application layout shell — graphite sidebar, sticky topbar, content column,
 * mobile bottom navigation. Desktop first; collapses at 820px (spec §4).
 */
export function CphAppShell({
  sidebar,
  bottomNav,
  header,
  topBarLeading,
  topBarActions,
  children,
}: Readonly<CphAppShellProps>) {
  const navItems = bottomNav?.items ?? sidebar?.navItems;

  const bottomNavExtras: Pick<CphBottomNavProps, "selectedId" | "onSelect"> = {};
  if (bottomNav?.selectedId !== undefined) {
    bottomNavExtras.selectedId = bottomNav.selectedId;
  }
  if (bottomNav?.onSelect !== undefined) {
    bottomNavExtras.onSelect = bottomNav.onSelect;
  }

  return (
    <div className={sidebar ? "cph-app-shell" : "cph-app-shell cph-app-shell--no-sidebar"}>
      {sidebar ? (
        <aside aria-label="Sidebar" className="cph-sidebar">
          <CphSidebar {...sidebar} />
        </aside>
      ) : null}

      <main className="cph-main">
        <CphTopBar
          {...(topBarLeading === undefined ? {} : { leading: topBarLeading })}
          {...(topBarActions === undefined ? {} : { actions: topBarActions })}
        >
          {header}
        </CphTopBar>
        <div className="cph-content">{children}</div>
      </main>

      {navItems ? (
        <CphBottomNav aria-label="Primary navigation" items={navItems} {...bottomNavExtras} />
      ) : null}
    </div>
  );
}
