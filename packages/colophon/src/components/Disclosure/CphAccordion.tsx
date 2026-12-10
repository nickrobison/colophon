import { useEffect, useRef, useState, type ReactNode } from "react";
import { DisclosureGroup, type Key } from "react-aria-components";

export interface CphAccordionProps {
  /** CphDisclosure children, each requiring an `id`. */
  children: ReactNode;
  /** Whether multiple items can be expanded at once. Defaults to `false`. */
  allowsMultipleExpanded?: boolean;
  /** Initial expanded ids (uncontrolled). */
  defaultExpandedKeys?: Iterable<Key>;
  /** Controlled expanded ids. */
  expandedKeys?: Iterable<Key>;
  /** Called when the expanded set changes. */
  onExpandedChange?: (keys: Set<Key>) => void;
  /** Whether all items are disabled. */
  isDisabled?: boolean;
  /** Class name for the wrapper element. */
  className?: string;
}

/** Accordion wrapper around CphDisclosure items; arrow keys move between triggers. */
export function CphAccordion({
  children,
  allowsMultipleExpanded = false,
  defaultExpandedKeys,
  expandedKeys,
  onExpandedChange,
  isDisabled,
  className = "",
}: Readonly<CphAccordionProps>) {
  const [keys, setKeys] = useState<Set<Key>>(() => new Set(defaultExpandedKeys ?? []));
  const controlled = expandedKeys !== undefined;
  const activeKeys = controlled ? new Set(expandedKeys) : keys;

  const handleExpandedChange = (next: Set<Key>) => {
    if (!controlled) {
      setKeys(next);
    }
    onExpandedChange?.(next);
  };

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key !== "ArrowDown" &&
        event.key !== "ArrowUp" &&
        event.key !== "Home" &&
        event.key !== "End"
      ) {
        return;
      }
      const triggers = Array.from(container.querySelectorAll<HTMLElement>("button[aria-controls]"));
      if (triggers.length === 0) {
        return;
      }
      const currentIndex = triggers.indexOf(document.activeElement as HTMLElement);
      let nextIndex: number;
      if (event.key === "ArrowDown") {
        nextIndex = (currentIndex + 1) % triggers.length;
      } else if (event.key === "ArrowUp") {
        nextIndex = (currentIndex - 1 + triggers.length) % triggers.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else {
        nextIndex = triggers.length - 1;
      }
      if (currentIndex === -1) {
        nextIndex = event.key === "ArrowUp" || event.key === "End" ? triggers.length - 1 : 0;
      }
      event.preventDefault();
      const target = triggers[nextIndex];
      if (target) {
        target.focus();
      }
    };
    container.addEventListener("keydown", handleKeyDown);
    return () => {
      container.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div ref={containerRef} className={className ? `cph-accordion ${className}` : "cph-accordion"}>
      <DisclosureGroup
        allowsMultipleExpanded={allowsMultipleExpanded}
        expandedKeys={activeKeys}
        onExpandedChange={handleExpandedChange}
        {...(isDisabled !== undefined ? { isDisabled } : {})}
      >
        {children}
      </DisclosureGroup>
    </div>
  );
}
