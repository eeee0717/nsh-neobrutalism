import { split, type JSX } from "nsh";
import { Menu as BaseMenu, type MenuProps as BaseMenuProps } from "nsh/base";
import { cn } from "../cn";
import { mergeStyleProps, POPUP_END_STYLE, popupStartStyle, popupTransitionStyle } from "../internal/style";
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

export interface DropdownMenuProps extends BaseMenuProps {}
export interface DropdownMenuGroupProps extends MenuGroupProps {}
export interface DropdownMenuLabelProps extends MenuLabelProps {}
export interface DropdownMenuItemProps extends MenuItemProps {}
export interface DropdownMenuCheckboxItemProps extends MenuCheckboxItemProps {}
export interface DropdownMenuRadioGroupProps extends MenuRadioGroupProps {}
export interface DropdownMenuRadioItemProps extends MenuRadioItemProps {}
export interface DropdownMenuSeparatorProps extends MenuSeparatorProps {}
export interface DropdownMenuShortcutProps extends MenuShortcutProps {}
export interface DropdownMenuSubProps extends MenuSubProps {}
export interface DropdownMenuSubTriggerProps extends MenuSubTriggerProps {}
export interface DropdownMenuSubContentProps extends MenuSubContentProps {}

/** Neobrutalist trigger-anchored action menu wrapping `nsh/base` `Menu`. */
export function DropdownMenu(props: DropdownMenuProps) {
  const [own, rest] = split(props, [
    "placement",
    "align",
    "offset",
    "margin",
    "popupClass",
    "backdropClass",
    "children",
  ]);

  return (
    <BaseMenu
      popupStartingStyle={popupStartStyle(own.placement ?? "bottom")}
      popupEndingStyle={POPUP_END_STYLE}
      {...rest}
      popupStyle={mergeStyleProps(popupTransitionStyle(), rest.popupStyle)}
      placement={own.placement ?? "bottom"}
      align={own.align ?? "start"}
      offset={own.offset ?? 4}
      margin={own.margin ?? 8}
      popupClass={cn(MENU_POPUP_CLASSES, own.popupClass)}
      backdropClass={cn(MENU_BACKDROP_CLASSES, own.backdropClass)}
    >
      {own.children}
    </BaseMenu>
  );
}

/** Logical group of `DropdownMenu` items (`role="group"`). */
export const DropdownMenuGroup: (props: DropdownMenuGroupProps) => JSX.Element =
  MenuGroup;

/** Non-interactive section label inside `DropdownMenu`. */
export const DropdownMenuLabel: (props: DropdownMenuLabelProps) => JSX.Element =
  MenuLabel;

/** Interactive action row inside `DropdownMenu`. */
export const DropdownMenuItem: (props: DropdownMenuItemProps) => JSX.Element =
  MenuItem;

/** Checkable item inside `DropdownMenu` with `role="menuitemcheckbox"` and `Check` Chrome Icon. */
export const DropdownMenuCheckboxItem: (
  props: DropdownMenuCheckboxItemProps,
) => JSX.Element = MenuCheckboxItem;

/** Exclusive single-choice radio group inside `DropdownMenu`. */
export const DropdownMenuRadioGroup: (
  props: DropdownMenuRadioGroupProps,
) => JSX.Element = MenuRadioGroup;

/** Exclusive radio item inside `DropdownMenuRadioGroup` with `role="menuitemradio"` and filled circular dot. */
export const DropdownMenuRadioItem: (
  props: DropdownMenuRadioItemProps,
) => JSX.Element = MenuRadioItem;

/** Crisp horizontal divider between `DropdownMenu` sections. */
export const DropdownMenuSeparator: (
  props: DropdownMenuSeparatorProps,
) => JSX.Element = MenuSeparator;

/** Right-aligned keyboard shortcut hint inside a `DropdownMenuItem`. */
export const DropdownMenuShortcut: (
  props: DropdownMenuShortcutProps,
) => JSX.Element = MenuShortcut;

/** Cascading submenu container inside `DropdownMenu`. */
export const DropdownMenuSub: (props: DropdownMenuSubProps) => JSX.Element =
  MenuSub;

/** Styled trigger row rendered in `DropdownMenuSub`'s `trigger` prop with a trailing `ChevronRight` icon. */
export const DropdownMenuSubTrigger: (
  props: DropdownMenuSubTriggerProps,
) => JSX.Element = MenuSubTrigger;

/** Optional structured content container inside `DropdownMenuSub`. */
export const DropdownMenuSubContent: (
  props: DropdownMenuSubContentProps,
) => JSX.Element = MenuSubContent;
