import {
  computed,
  context,
  signal,
  split,
  Text,
  View,
  type JSX,
  type TextProps,
  type ViewProps,
} from "nsh";
import {
  MenuItem as BaseMenuItem,
  MenuSeparator as BaseMenuSeparator,
  Submenu as BaseSubmenu,
  type MenuItemProps as BaseMenuItemProps,
  type MenuSeparatorProps as BaseMenuSeparatorProps,
  type SubmenuProps as BaseSubmenuProps,
} from "nsh/base";
import { Icon } from "nsh-icon";
import { Check, ChevronRight } from "nsh-icon-lucide";
import { cn } from "../cn";
import { wrapPrimitiveTextChildren } from "./children";

export type MenuItemVariant = "default" | "destructive";

export interface MenuItemVariantsOptions {
  variant?: MenuItemVariant;
  inset?: boolean;
  class?: string;
}

/** Shared Neobrutalism menu popup surface classes (`p-1.5` = 6px >= 4px ADR-0004 inner clearance). */
export const MENU_POPUP_CLASSES =
  "min-w-44 border-2 border-border rounded-(--radius) bg-primary text-primary-foreground shadow-[4px_4px_0_0_var(--border)] p-1.5 flex flex-col gap-0.5";

/** Shared Neobrutalism scrim backdrop classes when a menu presents as a sheet. */
export const MENU_BACKDROP_CLASSES = "bg-black/80";

const ITEM_BASE_CLASSES =
  "group flex flex-row items-center gap-2 rounded-(--radius) border-2 border-transparent px-2.5 py-1.5 text-sm font-medium text-primary-foreground focus:border-border focus:bg-secondary focus:text-foreground hover:border-border focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50";

const ITEM_VARIANT_CLASSES: Record<MenuItemVariant, string> = {
  default: "",
  destructive:
    "data-destructive:bg-destructive data-destructive:text-foreground data-destructive:focus:bg-destructive data-destructive:focus:border-border data-destructive:focus:text-foreground",
};

export const MENU_ITEM_TEXT_CLASSES =
  "text-sm font-medium text-primary-foreground group-focus:text-foreground group-data-destructive:text-foreground";

const MENU_INDICATOR_CLASSES =
  "size-4 shrink-0 flex items-center justify-center text-primary-foreground group-focus:text-foreground opacity-0 checked:opacity-100";

interface MenuRadioGroupContextValue {
  value: () => string | undefined;
  select: (value: string) => void;
}

const MenuRadioGroupContext = context<MenuRadioGroupContextValue>({
  value: () => undefined,
  select: () => {},
});

/** Compute Neobrutalism menu item Tailwind classes for a given variant and inset option. */
export function menuItemVariants(options?: MenuItemVariantsOptions): string {
  const variant = options?.variant ?? "default";
  return cn(
    ITEM_BASE_CLASSES,
    ITEM_VARIANT_CLASSES[variant],
    options?.inset && "ps-8",
    options?.class,
  );
}

export interface MenuGroupProps extends ViewProps {}

/** Logical section grouping related menu items with `role="group"`. */
export function MenuGroup(props: MenuGroupProps) {
  const [own, rest] = split(props, ["role", "class", "children"]);

  return (
    <View
      {...rest}
      role={own.role ?? "group"}
      class={cn("flex flex-col gap-0.5", own.class)}
    >
      {own.children}
    </View>
  );
}

export interface MenuLabelProps extends ViewProps {
  /** Align label text with inset/indicator items (`ps-8`). */
  inset?: boolean;
}

/** Non-interactive section heading inside a menu popup. */
export function MenuLabel(props: MenuLabelProps) {
  const [own, rest] = split(props, ["inset", "class", "children"]);

  return (
    <View
      {...rest}
      class={cn("px-2.5 py-1.5", own.inset && "ps-8", own.class)}
    >
      {wrapPrimitiveTextChildren(
        own.children,
        "text-xs font-bold text-primary-foreground opacity-80",
      )}
    </View>
  );
}

export interface MenuItemProps extends BaseMenuItemProps {
  /** Visual style of the menu item (`"default"` or `"destructive"`). */
  variant?: MenuItemVariant;
  /** Indent item content to align with checkbox/radio indicators (`ps-8`). */
  inset?: boolean;
}

/** Interactive action row wrapping `nsh/base` `MenuItem`. */
export function MenuItem(props: MenuItemProps) {
  const [own, rest] = split(props, [
    "variant",
    "destructive",
    "inset",
    "class",
    "children",
  ]);

  const isDestructive = () =>
    own.variant === "destructive" || Boolean(own.destructive);

  return (
    <BaseMenuItem
      {...rest}
      destructive={isDestructive()}
      class={menuItemVariants({
        variant: isDestructive() ? "destructive" : "default",
        inset: own.inset,
        class: own.class,
      })}
    >
      {wrapPrimitiveTextChildren(own.children, MENU_ITEM_TEXT_CLASSES)}
    </BaseMenuItem>
  );
}

export interface MenuCheckboxItemProps extends Omit<BaseMenuItemProps, "checked"> {
  /** Controlled checked state of the menu checkbox item. */
  checked?: boolean;
  /** Initial checked state when used as an uncontrolled menu checkbox item. */
  defaultChecked?: boolean;
  /** Called with the toggled boolean value when the checkbox item is selected. */
  onCheckedChange?: (checked: boolean) => void;
}

/** Checkable menu item with `role="menuitemcheckbox"` and a `Check` Chrome Icon indicator. */
export function MenuCheckboxItem(props: MenuCheckboxItemProps) {
  const [own, rest] = split(props, [
    "checked",
    "defaultChecked",
    "onCheckedChange",
    "onSelect",
    "role",
    "indicator",
    "indicatorClass",
    "class",
    "children",
  ]);

  const internalChecked = signal<boolean>(own.defaultChecked ?? false);
  const isChecked = () =>
    own.checked !== undefined ? own.checked : internalChecked();

  const handleSelect = () => {
    const next = !isChecked();
    if (own.checked === undefined) {
      internalChecked.set(next);
    }
    own.onCheckedChange?.(next);
    own.onSelect?.();
  };

  return (
    <BaseMenuItem
      {...rest}
      role={own.role ?? "menuitemcheckbox"}
      checked={isChecked()}
      onSelect={handleSelect}
      indicatorClass={cn(MENU_INDICATOR_CLASSES, own.indicatorClass)}
      indicator={
        own.indicator !== undefined ? own.indicator : <Icon icon={Check} size={14} />
      }
      class={menuItemVariants({ class: own.class })}
    >
      {wrapPrimitiveTextChildren(own.children, MENU_ITEM_TEXT_CLASSES)}
    </BaseMenuItem>
  );
}

export interface MenuRadioGroupProps extends ViewProps {
  /** Controlled selected radio item value. */
  value?: string;
  /** Initial selected radio item value when used uncontrolled. */
  defaultValue?: string;
  /** Called with the newly selected item's value. */
  onValueChange?: (value: string) => void;
}

/** Exclusive single-choice radio group managing selection context for `MenuRadioItem` children. */
export function MenuRadioGroup(props: MenuRadioGroupProps) {
  const [own, rest] = split(props, [
    "value",
    "defaultValue",
    "onValueChange",
    "role",
    "class",
    "children",
  ]);

  const internalValue = signal<string | undefined>(own.defaultValue);
  const currentValue = () =>
    own.value !== undefined ? own.value : internalValue();

  const select = (next: string) => {
    if (own.value === undefined) {
      internalValue.set(next);
    }
    own.onValueChange?.(next);
  };

  return (
    <MenuRadioGroupContext.Provider value={{ value: currentValue, select }}>
      <View
        {...rest}
        role={own.role ?? "radiogroup"}
        class={cn("flex flex-col gap-0.5", own.class)}
      >
        {own.children}
      </View>
    </MenuRadioGroupContext.Provider>
  );
}

export interface MenuRadioItemProps extends Omit<BaseMenuItemProps, "checked"> {
  /** Option value associated with this radio item inside `MenuRadioGroup`. */
  value: string;
}

/** Exclusive radio menu item with `role="menuitemradio"` and an ADR-0001 filled circular dot indicator. */
export function MenuRadioItem(props: MenuRadioItemProps) {
  const [own, rest] = split(props, [
    "value",
    "onSelect",
    "role",
    "indicator",
    "indicatorClass",
    "class",
    "children",
  ]);

  const ctx = MenuRadioGroupContext();
  const isChecked = () => ctx.value() === own.value;

  const handleSelect = () => {
    ctx.select(own.value);
    own.onSelect?.();
  };

  return (
    <BaseMenuItem
      {...rest}
      role={own.role ?? "menuitemradio"}
      checked={isChecked()}
      onSelect={handleSelect}
      indicatorClass={cn(MENU_INDICATOR_CLASSES, own.indicatorClass)}
      indicator={
        own.indicator !== undefined ? (
          own.indicator
        ) : (
          <View class="size-2 rounded-full bg-current" />
        )
      }
      class={menuItemVariants({ class: own.class })}
    >
      {wrapPrimitiveTextChildren(own.children, MENU_ITEM_TEXT_CLASSES)}
    </BaseMenuItem>
  );
}

export interface MenuSeparatorProps extends BaseMenuSeparatorProps {}

/** Crisp 2px horizontal divider between menu sections over `nsh/base` `MenuSeparator`. */
export function MenuSeparator(props: MenuSeparatorProps) {
  const [own, rest] = split(props, ["class"]);

  return (
    <BaseMenuSeparator
      {...rest}
      class={cn("-mx-1.5 my-1 h-0.5 bg-border", own.class)}
    />
  );
}

export interface MenuShortcutProps extends TextProps {}

/** Right-aligned monospace keyboard shortcut hint inside a menu item. */
export function MenuShortcut(props: MenuShortcutProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <Text
      {...rest}
      class={cn(
        "ms-auto text-xs font-mono text-primary-foreground opacity-80 group-focus:text-foreground group-data-destructive:text-foreground",
        own.class,
      )}
    >
      {own.children}
    </Text>
  );
}

interface MenuSubContextValue {
  disabled: () => boolean;
}

const MenuSubContext = context<MenuSubContextValue>({
  disabled: () => false,
});

const SUB_TRIGGER_DISABLED = new WeakMap<object, () => boolean>();

function readSubTriggerDisabled(trigger: JSX.Element | undefined): boolean {
  if (
    trigger !== null &&
    trigger !== undefined &&
    (typeof trigger === "object" || typeof trigger === "function")
  ) {
    return SUB_TRIGGER_DISABLED.get(trigger as object)?.() ?? false;
  }
  return false;
}

export interface MenuSubProps extends BaseSubmenuProps {}

function MenuSubInner(props: MenuSubProps) {
  const [own, rest] = split(props, ["offset", "disabled", "trigger", "children"]);
  const resolvedTrigger = computed(() => own.trigger);
  const isDisabled = () =>
    Boolean(own.disabled || readSubTriggerDisabled(resolvedTrigger()));

  return (
    <BaseSubmenu
      {...rest}
      disabled={isDisabled()}
      offset={own.offset ?? 6}
      trigger={resolvedTrigger()}
    >
      {own.children}
    </BaseSubmenu>
  );
}

/** Cascading submenu wrapping `nsh/base` `Submenu`; inherits popup chrome from its parent menu. */
export function MenuSub(props: MenuSubProps) {
  return (
    <MenuSubContext.Provider value={{ disabled: () => Boolean(props.disabled) }}>
      <MenuSubInner {...props} />
    </MenuSubContext.Provider>
  );
}

export interface MenuSubTriggerProps extends ViewProps {
  /** Indent trigger content to align with checkbox/radio indicators (`ps-8`). */
  inset?: boolean;
  /** Visually and semantically mark the submenu trigger as disabled. */
  disabled?: boolean;
  /** Override the default trailing `ChevronRight` Chrome Icon. */
  icon?: JSX.Element;
}

/** Styled trigger row rendered inside `MenuSub`'s `trigger` prop with a trailing `ChevronRight` Chrome Icon. */
export function MenuSubTrigger(props: MenuSubTriggerProps) {
  const [own, rest] = split(props, [
    "inset",
    "disabled",
    "icon",
    "accessibilityState",
    "class",
    "children",
  ]);

  const ownDisabled = () => Boolean(own.disabled);
  const subCtx = MenuSubContext();
  const isDisabled = () => Boolean(ownDisabled() || subCtx.disabled());

  const element = (
    <View
      {...rest}
      accessibilityState={
        isDisabled()
          ? { ...own.accessibilityState, disabled: true }
          : own.accessibilityState
      }
      class={menuItemVariants({
        inset: own.inset,
        class: cn(
          "w-full aria-expanded:border-border aria-expanded:bg-secondary aria-expanded:text-foreground",
          isDisabled() && "opacity-50",
          own.class,
        ),
      })}
    >
      {wrapPrimitiveTextChildren(
        own.children,
        "text-sm font-medium text-primary-foreground group-focus:text-foreground group-aria-expanded:text-foreground",
      )}
      <View class="ms-auto shrink-0 text-primary-foreground group-focus:text-foreground group-aria-expanded:text-foreground">
        {own.icon !== undefined ? own.icon : <Icon icon={ChevronRight} size={14} />}
      </View>
    </View>
  );

  if (element !== null && (typeof element === "object" || typeof element === "function")) {
    SUB_TRIGGER_DISABLED.set(element as object, ownDisabled);
  }

  return element;
}

export interface MenuSubContentProps extends ViewProps {}

/** Optional structured content container inside a cascading `MenuSub`. */
export function MenuSubContent(props: MenuSubContentProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <View {...rest} class={cn("flex flex-col gap-0.5", own.class)}>
      {own.children}
    </View>
  );
}
