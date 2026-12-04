import type { ReactNode } from "react";
import {
  Menu as RACMenu,
  MenuItem,
  MenuTrigger,
  Popover,
  type Placement,
  type MenuItemProps,
} from "react-aria-components";

import { CphButton, type CphButtonProps } from "../Button/CphButton";
import { CphIcon, type CphIconName } from "../Icon/CphIcon";

/** Chrome and anchor preset for the menu. */
export type CphMenuPlacement = Placement;

export interface CphMenuItem {
  id: string;
  label: string;
  icon?: CphIconName;
  /** Renders with error styling — delete/remove semantics. */
  isDestructive?: boolean;
  isDisabled?: boolean;
}

export interface CphMenuProps {
  items: readonly CphMenuItem[];
  /** Accessible name for the trigger and the menu. */
  label: string;
  /** Content of the trigger button. Defaults to `label`. */
  children?: ReactNode;
  onAction?: (id: string) => void;
  triggerVariant?: CphButtonProps["variant"];
  /** Anchor and edge placement for the popover. Defaults to `"bottom end"`. */
  placement?: CphMenuPlacement;
  /** Controlled open state. */
  isOpen?: boolean;
  /** Uncontrolled initial open state. Defaults to `false`. */
  defaultOpen?: boolean;
  /** Called whenever the open state changes, including dismissal paths. */
  onOpenChange?: (isOpen: boolean) => void;
  /** Supplied by the trigger to keep the popover open while the trigger holds focus. */
  "aria-label"?: string;
  className?: string;
}

/**
 * The standard "trigger button → popover menu" pattern, built on React Aria
 * `MenuTrigger` / `Popover` / `Menu` / `MenuItem`: arrow, Home, End, typeahead
 * and Enter/Space activation come from the menu, and Escape dismisses the
 * popover and returns focus to the trigger. Disabled items stay in the DOM.
 */
export function CphMenu({
  items,
  label,
  children,
  onAction,
  triggerVariant = "secondary",
  placement = "bottom end",
  isOpen,
  defaultOpen = false,
  onOpenChange,
  "aria-label": ariaLabel,
  className,
}: Readonly<CphMenuProps>) {
  return (
    <MenuTrigger
      {...(isOpen === undefined ? {} : { isOpen })}
      defaultOpen={defaultOpen}
      {...(onOpenChange === undefined ? {} : { onOpenChange })}
    >
      <CphButton
        variant={triggerVariant}
        aria-label={ariaLabel ?? label}
        {...(className === undefined ? {} : { className })}
      >
        {children ?? label}
      </CphButton>
      <Popover className="cph-menu__popover" placement={placement}>
        <RACMenu
          aria-label={label}
          className="cph-menu"
          onAction={(action) => onAction?.(String(action))}
        >
          {items.map((item) => {
            const itemProps: Omit<MenuItemProps<string>, "key"> = {
              id: item.id,
              textValue: item.label,
              className: `cph-menu__item${item.isDestructive ? " cph-menu__item--destructive" : ""}`,
            };
            if (item.isDisabled === undefined) {
              itemProps.isDisabled = false;
            }
            return (
              <MenuItem {...itemProps} key={item.id}>
                {item.icon !== undefined && <CphIcon name={item.icon} />}
                <span>{item.label}</span>
              </MenuItem>
            );
          })}
        </RACMenu>
      </Popover>
    </MenuTrigger>
  );
}
