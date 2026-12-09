import { split, type JSX } from "nsh";
import {
  ContextMenu as BaseContextMenu,
  type ContextMenuProps as BaseContextMenuProps,
} from "nsh/base";
import { cn } from "../cn";
import {
  MENU_BACKDROP_CLASSES,
  MENU_POPUP_CLASSES,
  MenuCheckboxItem,
  MenuGroup,
  MenuItem,
  MenuLabel,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuShortcut,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  menuItemVariants,
  type MenuCheckboxItemProps,
  type MenuGroupProps,
  type MenuItemProps,
  type MenuItemVariant,
  type MenuItemVariantsOptions,
  type MenuLabelProps,
  type MenuRadioGroupProps,
  type MenuRadioItemProps,
  type MenuSeparatorProps,
  type MenuShortcutProps,
  type MenuSubContentProps,
  type MenuSubProps,
  type MenuSubTriggerProps,
} from "../internal/menu";

export { menuItemVariants, type MenuItemVariant, type MenuItemVariantsOptions };

export interface ContextMenuProps extends BaseContextMenuProps {}
export interface ContextMenuGroupProps extends MenuGroupProps {}
export interface ContextMenuLabelProps extends MenuLabelProps {}
export interface ContextMenuItemProps extends MenuItemProps {}
export interface ContextMenuCheckboxItemProps extends MenuCheckboxItemProps {}
export interface ContextMenuRadioGroupProps extends MenuRadioGroupProps {}
export interface ContextMenuRadioItemProps extends MenuRadioItemProps {}
export interface ContextMenuSeparatorProps extends MenuSeparatorProps {}
export interface ContextMenuShortcutProps extends MenuShortcutProps {}
export interface ContextMenuSubProps extends MenuSubProps {}
export interface ContextMenuSubTriggerProps extends MenuSubTriggerProps {}
export interface ContextMenuSubContentProps extends MenuSubContentProps {}

/** Neobrutalist pointer-anchored context menu wrapping `nsh/base` `ContextMenu`. */
export function ContextMenu(props: ContextMenuProps) {
  const [own, rest] = split(props, [
    "offset",
    "margin",
    "popupClass",
    "backdropClass",
    "children",
  ]);

  return (
    <BaseContextMenu
      {...rest}
      offset={own.offset ?? 4}
      margin={own.margin ?? 8}
      popupClass={cn(MENU_POPUP_CLASSES, own.popupClass)}
      backdropClass={cn(MENU_BACKDROP_CLASSES, own.backdropClass)}
    >
      {own.children}
    </BaseContextMenu>
  );
}

/** Logical group of `ContextMenu` items (`role="group"`). */
export const ContextMenuGroup: (props: ContextMenuGroupProps) => JSX.Element =
  MenuGroup;

/** Non-interactive section label inside `ContextMenu`. */
export const ContextMenuLabel: (props: ContextMenuLabelProps) => JSX.Element =
  MenuLabel;

/** Interactive action row inside `ContextMenu`. */
export const ContextMenuItem: (props: ContextMenuItemProps) => JSX.Element =
  MenuItem;

/** Checkable item inside `ContextMenu` with `role="menuitemcheckbox"` and `Check` Chrome Icon. */
export const ContextMenuCheckboxItem: (
  props: ContextMenuCheckboxItemProps,
) => JSX.Element = MenuCheckboxItem;

/** Exclusive single-choice radio group inside `ContextMenu`. */
export const ContextMenuRadioGroup: (
  props: ContextMenuRadioGroupProps,
) => JSX.Element = MenuRadioGroup;

/** Exclusive radio item inside `ContextMenuRadioGroup` with `role="menuitemradio"` and filled circular dot. */
export const ContextMenuRadioItem: (
  props: ContextMenuRadioItemProps,
) => JSX.Element = MenuRadioItem;

/** Crisp horizontal divider between `ContextMenu` sections. */
export const ContextMenuSeparator: (
  props: ContextMenuSeparatorProps,
) => JSX.Element = MenuSeparator;

/** Right-aligned keyboard shortcut hint inside a `ContextMenuItem`. */
export const ContextMenuShortcut: (
  props: ContextMenuShortcutProps,
) => JSX.Element = MenuShortcut;

/** Cascading submenu container inside `ContextMenu`. */
export const ContextMenuSub: (props: ContextMenuSubProps) => JSX.Element =
  MenuSub;

/** Styled trigger row rendered in `ContextMenuSub`'s `trigger` prop with a trailing `ChevronRight` icon. */
export const ContextMenuSubTrigger: (
  props: ContextMenuSubTriggerProps,
) => JSX.Element = MenuSubTrigger;

/** Optional structured content container inside `ContextMenuSub`. */
export const ContextMenuSubContent: (
  props: ContextMenuSubContentProps,
) => JSX.Element = MenuSubContent;
