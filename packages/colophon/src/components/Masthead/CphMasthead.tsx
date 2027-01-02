import type { ReactElement, ReactNode } from "react";
import { Link } from "react-aria-components";

import { composeClassName } from "../../utils/composeClassName";
import { CphButton } from "../Button/CphButton";

export interface CphMastheadBrand {
  /** Mark inside the brand tile, e.g. "K". */
  mark: ReactNode;
  /** Brand name. */
  name: ReactNode;
  /** Optional subtitle line under the name. */
  subtitle?: ReactNode;
  /** Link destination. When supplied the brand renders as a link. */
  href?: string;
  /** Press handler when the brand is rendered as a button (no href). */
  onPress?: () => void;
}

export interface CphMastheadNavItem {
  id: string;
  label: ReactNode;
}

export interface CphMastheadProps {
  brand: CphMastheadBrand;
  navItems: readonly CphMastheadNavItem[];
  selectedId?: string;
  onSelect?: (id: string) => void;
  /** Accessible name for the page navigation. */
  navLabel?: string;
  actions?: ReactNode;
  className?: string;
}

/** Standalone page header: brand link, horizontal page nav, and trailing actions. */
export function CphMasthead({
  brand,
  navItems,
  selectedId,
  onSelect,
  navLabel = "Primary navigation",
  actions,
  // Stryker disable next-line StringLiteral
  className = "",
}: Readonly<CphMastheadProps>): ReactElement {
  // Stryker disable all
  const brandContent = (
    <>
      <span className="cph-masthead__brand-mark" aria-hidden="true">
        {brand.mark}
      </span>
      <span className="cph-masthead__brand-copy">
        <strong>{brand.name}</strong>
        {brand.subtitle !== undefined && <small>{brand.subtitle}</small>}
      </span>
    </>
  );

  let brandNode: ReactElement;
  if (brand.href !== undefined) {
    brandNode = (
      <Link
        className="cph-masthead__brand"
        href={brand.href}
        {...(brand.onPress ? { onPress: brand.onPress } : {})}
      >
        {brandContent}
      </Link>
    );
  } else if (brand.onPress !== undefined) {
    brandNode = (
      <CphButton variant="text" className="cph-masthead__brand" onPress={brand.onPress}>
        {brandContent}
      </CphButton>
    );
  } else {
    brandNode = <span className="cph-masthead__brand">{brandContent}</span>;
  }

  return (
    <header className={composeClassName("cph-masthead", className)}>
      {brandNode}
      {navItems.length > 0 && (
        <nav aria-label={navLabel} className="cph-masthead__nav">
          {navItems.map((item) => {
            const isCurrent = selectedId === item.id;
            return (
              <CphButton
                key={item.id}
                variant="text"
                className="cph-masthead__nav-item"
                {...(isCurrent ? { "aria-current": "page" as const } : {})}
                onPress={() => onSelect?.(item.id)}
              >
                {item.label}
              </CphButton>
            );
          })}
        </nav>
      )}
      {actions !== undefined && <div className="cph-masthead__actions">{actions}</div>}
    </header>
  );
  // Stryker restore all
}
