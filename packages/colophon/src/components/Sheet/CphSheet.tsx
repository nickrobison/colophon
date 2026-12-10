import { useState, type ReactNode } from "react";
import { Sheet, SheetOverlay } from "react-aria-components";

export interface CphSheetProps {
  /** Sheet content, typically a heading plus body region. */
  children?: ReactNode;
  /** Controlled open state. */
  isOpen?: boolean;
  /** Uncontrolled initial open state. Defaults to `false`. */
  defaultOpen?: boolean;
  /** Called whenever the open state changes, including dismissal paths. */
  onOpenChange?: (isOpen: boolean) => void;
  className?: string;
}

/**
 * A right slide-over panel built on the React Aria `Sheet` primitives.
 *
 * The panel is anchored to the right edge of the viewport and is dismissible
 * through Escape, outside press, and swipe. When `isOpen` is provided the
 * component is controlled: the consumer must update `isOpen` for the panel
 * to close. Otherwise `defaultOpen` seeds the initial state and
 * `onOpenChange` reports every change.
 */
export function CphSheet({
  children,
  isOpen,
  defaultOpen,
  onOpenChange,
  className,
}: Readonly<CphSheetProps>) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen ?? false);
  const isControlled = isOpen !== undefined;
  const open = isControlled ? isOpen : internalOpen;

  const setOpen = (next: boolean) => {
    if (!isControlled) {
      setInternalOpen(next);
    }
    onOpenChange?.(next);
  };

  if (!open) {
    return null;
  }

  const classNameProp = `cph-sheet cph-sheet--right ${className ?? ""}`.trim();
  return (
    <SheetOverlay position="right" isOpen={open} onOpenChange={setOpen}>
      <Sheet className={classNameProp}>{children}</Sheet>
    </SheetOverlay>
  );
}
