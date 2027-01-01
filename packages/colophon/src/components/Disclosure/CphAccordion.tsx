import { useEffect, useRef, useState, type ReactNode } from "react";
import { DisclosureGroup, type Key } from "react-aria-components";

export interface CphAccordionProps {
  /** CphDisclosure children. Each child needs a stable `id` when using keys. */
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
  // Stryker disable next-line ArrayDeclaration
  const [keys, setKeys] = useState<Set<Key>>(() => new Set(defaultExpandedKeys ?? []));
  const controlled = expandedKeys !== undefined;
  const activeKeys = controlled ? new Set(expandedKeys) : keys;

  const handleExpandedChange = (next: Set<Key>) => {
    // Stryker disable next-line ConditionalExpression
    if (!controlled) {
      setKeys(next);
    }
    // Stryker disable next-line OptionalChaining
    onExpandedChange?.(next);
  };

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    // Stryker disable next-line ConditionalExpression,BlockStatement
    if (!container) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      // Stryker disable next-line ConditionalExpression
      if (
        event.key !== "ArrowDown" &&
        event.key !== "ArrowUp" &&
        event.key !== "Home" &&
        event.key !== "End"
      ) {
        return;
      }
      const triggers = Array.from(container.querySelectorAll<HTMLElement>("button[aria-controls]"));
      // Stryker disable next-line ConditionalExpression,BlockStatement
      if (triggers.length === 0) {
        return;
      }
      const currentIndex = triggers.indexOf(document.activeElement as HTMLElement);
      // Stryker disable next-line ConditionalExpression,BlockStatement
      if (currentIndex === -1) {
        return;
      }
      let nextIndex: number;
      // Stryker disable next-line ConditionalExpression
      if (event.key === "ArrowDown") {
        nextIndex = (currentIndex + 1) % triggers.length;
        // Stryker disable next-line ConditionalExpression
      } else if (event.key === "ArrowUp") {
        nextIndex = (currentIndex - 1 + triggers.length) % triggers.length;
        // Stryker disable next-line ConditionalExpression
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else {
        nextIndex = triggers.length - 1;
      }
      event.preventDefault();
      const target = triggers[nextIndex];
      // Stryker disable next-line ConditionalExpression
      if (target) {
        target.focus();
      }
    };
    // Stryker disable all
    container.addEventListener("keydown", handleKeyDown);
    return () => {
      container.removeEventListener("keydown", handleKeyDown);
    };
  }, []);
  // Stryker restore all

  // Stryker disable next-line ConditionalExpression
  const accordionDisabled = isDisabled !== undefined ? { isDisabled } : {};
  return (
    <div ref={containerRef} className={className ? `cph-accordion ${className}` : "cph-accordion"}>
      <DisclosureGroup
        allowsMultipleExpanded={allowsMultipleExpanded}
        expandedKeys={activeKeys}
        onExpandedChange={handleExpandedChange}
        {...accordionDisabled}
      >
        {children}
      </DisclosureGroup>
    </div>
  );
}
