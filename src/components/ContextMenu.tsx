import { split, type JSX } from "nsh";
import {
  ContextMenu as BaseContextMenu,
  type ContextMenuProps as BaseContextMenuProps,
} from "nsh/base";
import { cn } from "../cn";
import { wrapPrimitiveTextChildren } from "../internal/children";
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
  type MenuCheckboxItemProps,
  type MenuGroupProps,
  type MenuItemProps,
  type MenuLabelProps,
  type MenuRadioGroupProps,
  type MenuRadioItemProps,
  type MenuSeparatorProps,
  type MenuShortcutProps,
  type MenuSubContentProps,
  type MenuSubProps,
  type MenuSubTriggerProps,
} from "../internal/menu";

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
      popupStartingStyle={popupStartStyle("bottom")}
      popupEndingStyle={POPUP_END_STYLE}
      {...rest}
      popupStyle={mergeStyleProps(popupTransitionStyle(), rest.popupStyle)}
      offset={own.offset ?? 4}
      margin={own.margin ?? 8}
      popupClass={cn(MENU_POPUP_CLASSES, "min-w-32", own.popupClass)}
      backdropClass={cn(MENU_BACKDROP_CLASSES, own.backdropClass)}
    >
      {own.children}
    </BaseContextMenu>
  );
}

/** Logical group of `ContextMenu` items (`role="group"`). */
export function ContextMenuGroup(props: ContextMenuGroupProps) {
  return <MenuGroup {...props} class={cn("gap-0", props.class)} />;
}

/** Non-interactive section label inside `ContextMenu`. */
export function ContextMenuLabel(props: ContextMenuLabelProps) {
  const [own, rest] = split(props, ["class", "children"]);
  return (
    <MenuLabel {...rest} class={cn("px-2 border-2 border-transparent", rest.inset && "ps-8", own.class)}>
      {wrapPrimitiveTextChildren(own.children, "text-sm font-medium text-foreground")}
    </MenuLabel>
  );
}

/** Interactive action row inside `ContextMenu`. */
export function ContextMenuItem(props: ContextMenuItemProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const destructive = () => rest.variant === "destructive" || rest.destructive;
  return (
    <MenuItem
      {...rest}
      class={cn(
        "py-1.5",
        destructive() && "data-destructive:bg-transparent data-destructive:text-destructive data-destructive:hover:bg-destructive data-destructive:hover:text-destructive-foreground data-destructive:focus:bg-destructive data-destructive:focus:text-destructive-foreground",
        own.class,
      )}
    >
      {destructive()
        ? wrapPrimitiveTextChildren(own.children, "text-sm font-medium text-destructive group-hover:text-destructive-foreground group-focus:text-destructive-foreground")
        : own.children}
    </MenuItem>
  );
}

/** Checkable item inside `ContextMenu` with `role="menuitemcheckbox"` and `Check` Chrome Icon. */
export function ContextMenuCheckboxItem(props: ContextMenuCheckboxItemProps) {
  return <MenuCheckboxItem {...props} class={cn("py-1.5", props.class)} />;
}

/** Exclusive single-choice radio group inside `ContextMenu`. */
export function ContextMenuRadioGroup(props: ContextMenuRadioGroupProps) {
  return <MenuRadioGroup {...props} class={cn("gap-0", props.class)} />;
}

/** Exclusive radio item inside `ContextMenuRadioGroup` with `role="menuitemradio"` and filled circular dot. */
export function ContextMenuRadioItem(props: ContextMenuRadioItemProps) {
  return <MenuRadioItem {...props} class={cn("py-1.5", props.class)} />;
}

/** Crisp horizontal divider between `ContextMenu` sections. */
export const ContextMenuSeparator: (
  props: ContextMenuSeparatorProps,
) => JSX.Element = MenuSeparator;

/** Right-aligned keyboard shortcut hint inside a `ContextMenuItem`. */
export function ContextMenuShortcut(props: ContextMenuShortcutProps) {
  return <MenuShortcut {...props} class={cn("font-sans tracking-widest opacity-100", props.class)} />;
}

/** Cascading submenu container inside `ContextMenu`. */
export const ContextMenuSub: (props: ContextMenuSubProps) => JSX.Element =
  MenuSub;

/** Styled trigger row rendered in `ContextMenuSub`'s `trigger` prop with a trailing `ChevronRight` icon. */
export function ContextMenuSubTrigger(props: ContextMenuSubTriggerProps) {
  return <MenuSubTrigger {...props} class={cn("py-1.5 aria-expanded:bg-primary", props.class)} />;
}

/** Optional structured content container inside `ContextMenuSub`. */
export function ContextMenuSubContent(props: ContextMenuSubContentProps) {
  return <MenuSubContent {...props} class={cn("gap-0", props.class)} />;
}
