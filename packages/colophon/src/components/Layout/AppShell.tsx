import type { CSSProperties, ReactNode } from "react";

import { CphBottomNav, type CphBottomNavProps } from "../Nav/BottomNav";
import { CphSidebar, type CphSidebarProps } from "../Nav/Sidebar";
import { CphTopBar } from "../Nav/TopBar";
import type { CphContentMaxWidth } from "./Content";

export interface CphAppShellProps {
  /** Accessible name for the sidebar rail. Defaults to "Sidebar". */
  sidebarLabel?: string;
  /** Accessible name for the mobile bottom navigation. Defaults to "Primary navigation". */
  navLabel?: string;
  /** Pass the sidebar config and it renders inside the graphite rail. */
  sidebar?: CphSidebarProps;
  /** Pass the nav items and it renders the mobile bottom bar. */
  bottomNav?: Omit<CphBottomNavProps, "aria-label">;
  header?: ReactNode;
  topBarLeading?: ReactNode;
  topBarActions?: ReactNode;
  /** Overrides --cph-topbar-h on the shell root. */
  topBarHeight?: string;
  /** Content column max-width modifier. Defaults to "default". */
  contentMaxWidth?: CphContentMaxWidth;
  children: ReactNode;
}

/**
 * Application layout shell — graphite sidebar, sticky topbar, content column,
 * mobile bottom navigation. Desktop first; collapses at 820px (spec §4).
 */
export function CphAppShell({
  sidebarLabel = "Sidebar",
  navLabel = "Primary navigation",
  sidebar,
  bottomNav,
  header,
  topBarLeading,
  topBarActions,
  topBarHeight,
  contentMaxWidth = "default",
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

  const shellStyle: CSSProperties | undefined =
    // Stryker disable next-line ConditionalExpression
    topBarHeight === undefined ? undefined : ({ "--cph-topbar-h": topBarHeight } as CSSProperties);

  return (
    <div
      className={sidebar ? "cph-app-shell" : "cph-app-shell cph-app-shell--no-sidebar"}
      style={shellStyle}
    >
      {sidebar ? (
        <aside aria-label={sidebarLabel} className="cph-sidebar">
          <CphSidebar {...sidebar} />
        </aside>
      ) : null}

      <main className="cph-main">
        <CphTopBar
          // Stryker disable next-line ConditionalExpression
          {...(topBarLeading === undefined ? {} : { leading: topBarLeading })}
          // Stryker disable next-line ConditionalExpression
          {...(topBarActions === undefined ? {} : { actions: topBarActions })}
        >
          {header}
        </CphTopBar>
        <div className={`cph-content cph-content--${contentMaxWidth}`}>{children}</div>
      </main>

      {navItems ? (
        <CphBottomNav aria-label={navLabel} items={navItems} {...bottomNavExtras} />
      ) : null}
    </div>
  );
}
