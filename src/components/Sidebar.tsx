import {
  cleanup,
  context,
  effect,
  keymap,
  reduceMotion,
  Scroll,
  signal,
  split,
  View,
  windowSize,
  type JSX,
  type ScrollProps,
  type StyleProp,
  type ViewProps,
  type ViewRef,
  type ViewStyle,
} from "nsh";
import {
  Button as BaseButton,
  type ButtonProps as BaseButtonProps,
} from "nsh/base";
import { Icon } from "nsh-icon";
import { PanelLeft } from "nsh-icon-lucide";
import { cn } from "../cn";
import { resolveRenderableChildren, wrapPrimitiveTextChildren } from "../internal/children";
import { mergeStyleProps, PRESS_TRANSITION_STYLE } from "../internal/style";
import { Button, type ButtonProps } from "./Button";
import { Input, type InputProps } from "./Input";
import { Sheet, SheetContent } from "./Sheet";
import { Skeleton } from "./Skeleton";
import { Tooltip } from "./Tooltip";

const DEFAULT_SHORTCUT = "mod+b";
const DEFAULT_MOBILE_BREAKPOINT = 768;

export type SidebarSide = "left" | "right";
export type SidebarVariant = "sidebar" | "floating" | "inset";
export type SidebarCollapsible = "offcanvas" | "icon" | "none";
export type SidebarState = "expanded" | "collapsed";
export type SidebarMenuButtonVariant = "default" | "outline";
export type SidebarMenuButtonSize = "default" | "sm" | "lg";

export interface SidebarMenuButtonVariantsOptions {
  variant?: SidebarMenuButtonVariant;
  size?: SidebarMenuButtonSize;
  isActive?: boolean;
  class?: string;
}

export interface SidebarContextValue {
  state: () => SidebarState;
  open: () => boolean;
  setOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  openMobile: () => boolean;
  setOpenMobile: (open: boolean | ((prev: boolean) => boolean)) => void;
  isMobile: () => boolean;
  toggleSidebar: () => void;
}

export interface SidebarProviderProps extends ViewProps {
  /** Initial desktop open state for uncontrolled mode (default `true`). */
  defaultOpen?: boolean;
  /** Controlled desktop open state. */
  open?: boolean;
  /** Called when the desktop open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** Viewport width threshold in points below which mobile `Sheet` mode activates (default `768`). */
  mobileBreakpoint?: number;
  /**
   * Keystroke passed to `nsh` `keymap.bind` to toggle the sidebar (default `"mod+b"`).
   * Pass `false` or `null` to disable keyboard shortcut registration.
   */
  shortcut?: string | false | null;
}

export interface SidebarProps extends ViewProps {
  /** Edge of the shell the sidebar docks to (default `"left"`). */
  side?: SidebarSide;
  /** Visual framing variant (default `"sidebar"`). */
  variant?: SidebarVariant;
  /** Desktop collapse mode (default `"offcanvas"`). */
  collapsible?: SidebarCollapsible;
  /** Show the dismiss button inside the mobile `Sheet` drawer (default `true`). */
  showMobileCloseButton?: boolean;
  /** Accessible title applied to the mobile `Sheet` drawer (default `"Sidebar"`). */
  mobileTitle?: string;
}

export interface SidebarTriggerProps extends ButtonProps {
  /** Override the default `PanelLeft` Chrome Icon inside the trigger button. */
  icon?: JSX.Element;
}

export interface SidebarRailProps extends BaseButtonProps {}
export interface SidebarInsetProps extends ViewProps {}
export interface SidebarInputProps extends InputProps {}
export interface SidebarHeaderProps extends ViewProps {
  /** Content to keep in the icon rail, such as a workspace icon. */
  collapsedContent?: JSX.Element;
}
export interface SidebarFooterProps extends SidebarHeaderProps {}
export interface SidebarSeparatorProps extends ViewProps {}
export interface SidebarContentProps extends ScrollProps {}
export interface SidebarGroupProps extends ViewProps {}
export interface SidebarGroupLabelProps extends ViewProps {}
export interface SidebarGroupActionProps extends BaseButtonProps {}
export interface SidebarGroupContentProps extends ViewProps {}
export interface SidebarMenuProps extends ViewProps {}
export interface SidebarMenuItemProps extends ViewProps {}

export interface SidebarMenuButtonProps extends Omit<BaseButtonProps, "selected"> {
  /** Leading icon that stays centered when the menu collapses. */
  icon?: JSX.Element;
  /** Marks this menu item as the active route or selection. */
  isActive?: boolean;
  /** Visual style variant (default `"default"`). */
  variant?: SidebarMenuButtonVariant;
  /** Height and spacing preset (default `"default"`). */
  size?: SidebarMenuButtonSize;
  /** Optional tooltip text or `<Tooltip>` shown when collapsed in `"icon"` mode. */
  tooltip?: string | JSX.Element;
  /** Optional `testID` forwarded to the auto-attached `Tooltip` in `"icon"` mode. */
  tooltipTestID?: string;
}

export interface SidebarMenuActionProps extends BaseButtonProps {
  /** Reveal the trailing action only when the parent `SidebarMenuItem` is hovered or focused. */
  showOnHover?: boolean;
}

export interface SidebarMenuBadgeProps extends ViewProps {}

export interface SidebarMenuSkeletonProps extends ViewProps {
  /** Render a leading square icon skeleton placeholder. */
  showIcon?: boolean;
}

export interface SidebarMenuSubProps extends ViewProps {}
export interface SidebarMenuSubItemProps extends ViewProps {}

export interface SidebarMenuSubButtonProps extends Omit<BaseButtonProps, "selected"> {
  /** Size preset (default `"md"`). */
  size?: "sm" | "md";
  /** Marks this submenu link as active. */
  isActive?: boolean;
}

interface SidebarProviderInternalValue extends SidebarContextValue {
  activeVariant: () => SidebarVariant;
  setActiveVariant: (variant: SidebarVariant) => void;
}

interface SidebarInstanceContextValue {
  side: () => SidebarSide;
  variant: () => SidebarVariant;
  collapsible: () => SidebarCollapsible;
  isIconCollapsed: () => boolean;
  hasMobileCloseButton: () => boolean;
}

const SidebarContext = context<SidebarProviderInternalValue | null>(null);

const SidebarInstanceContext = context<SidebarInstanceContextValue>({
  side: () => "left",
  variant: () => "sidebar",
  collapsible: () => "offcanvas",
  isIconCollapsed: () => false,
  hasMobileCloseButton: () => false,
});

const MENU_BUTTON_BASE_CLASSES =
  "flex flex-row items-center gap-2 w-full rounded-(--radius) outline-2 outline-transparent text-left text-sm font-medium text-foreground hover:bg-primary hover:text-primary-foreground hover:outline-border focus-visible:bg-primary focus-visible:text-primary-foreground focus-visible:outline-border disabled:opacity-50";

const MENU_BUTTON_SIZE_CLASSES: Record<SidebarMenuButtonSize, string> = {
  default: "h-8 px-2 text-sm",
  sm: "h-7 px-2 text-xs",
  lg: "h-12 px-2 text-sm",
};

const MENU_BUTTON_INACTIVE_CLASSES: Record<SidebarMenuButtonVariant, string> = {
  default: "bg-transparent",
  outline: "outline-border bg-secondary",
};

const MENU_BUTTON_ACTIVE_CLASSES =
  "outline-border bg-primary text-primary-foreground";

const SIDEBAR_MOTION = { type: "linear", duration: 200 } as const;

const RAIL_Z_STYLE: ViewStyle = {
  zIndex: 20,
};

/** Compute Neobrutalism `SidebarMenuButton` Tailwind classes for a given variant, size, and active state. */
export function sidebarMenuButtonVariants(
  options?: SidebarMenuButtonVariantsOptions,
): string {
  const variant = options?.variant ?? "default";
  const size = options?.size ?? "default";
  const isActive = options?.isActive ?? false;

  return cn(
    MENU_BUTTON_BASE_CLASSES,
    MENU_BUTTON_SIZE_CLASSES[size],
    isActive ? MENU_BUTTON_ACTIVE_CLASSES : MENU_BUTTON_INACTIVE_CLASSES[variant],
    options?.class,
  );
}

/** Read the nearest `SidebarProvider` context; throws when called outside `SidebarProvider`. */
export function useSidebar(): SidebarContextValue {
  const ctx = SidebarContext();
  if (!ctx) {
    throw new Error("useSidebar must be used within a SidebarProvider.");
  }
  return ctx;
}

/**
 * Root application-shell state provider for `Sidebar` managing controlled/uncontrolled desktop
 * open state, narrow-viewport mobile `Sheet` state, and the `Mod+B` keyboard shortcut.
 */
export function SidebarProvider(props: SidebarProviderProps) {
  const [own, rest] = split(props, [
    "defaultOpen",
    "open",
    "onOpenChange",
    "mobileBreakpoint",
    "shortcut",
    "class",
    "children",
  ]);

  const internalOpen = signal<boolean>(own.defaultOpen ?? true);
  const openMobile = signal<boolean>(false);
  const activeVariant = signal<SidebarVariant>("sidebar");

  const open = (): boolean => (own.open !== undefined ? own.open : internalOpen());
  const state = (): SidebarState => (open() ? "expanded" : "collapsed");
  const isMobile = (): boolean =>
    windowSize().width < (own.mobileBreakpoint ?? DEFAULT_MOBILE_BREAKPOINT);

  const setOpen = (value: boolean | ((prev: boolean) => boolean)) => {
    const next = typeof value === "function" ? value(open()) : value;
    if (next === open()) {
      return;
    }
    if (own.open === undefined) {
      internalOpen.set(next);
    }
    own.onOpenChange?.(next);
  };

  const setOpenMobile = (value: boolean | ((prev: boolean) => boolean)) => {
    const next = typeof value === "function" ? value(openMobile()) : value;
    if (next === openMobile()) {
      return;
    }
    openMobile.set(next);
  };

  const toggleSidebar = () => {
    if (isMobile()) {
      setOpenMobile((prev) => !prev);
    } else {
      setOpen((prev) => !prev);
    }
  };

  effect(() => {
    const rawShortcut = own.shortcut;
    if (rawShortcut === false || rawShortcut === null) {
      return;
    }
    const keystroke = rawShortcut ?? DEFAULT_SHORTCUT;
    const dispose = keymap.bind(keystroke, () => {
      toggleSidebar();
    });
    cleanup(dispose);
  });

  const value: SidebarProviderInternalValue = {
    state,
    open,
    setOpen,
    openMobile,
    setOpenMobile,
    isMobile,
    toggleSidebar,
    activeVariant,
    setActiveVariant: (next) => activeVariant.set(next),
  };

  return (
    <SidebarContext.Provider value={value}>
      <View
        {...rest}
        class={cn("flex flex-row w-full flex-1 overflow-hidden bg-background", own.class)}
      >
        {own.children}
      </View>
    </SidebarContext.Provider>
  );
}

/**
 * Collapsible Neobrutalist sidebar panel supporting `left`/`right` sides, `sidebar`/`floating`/`inset`
 * variants, `offcanvas`/`icon`/`none` desktop collapse modes, and narrow-viewport `Sheet` fallback.
 */
export function Sidebar(props: SidebarProps) {
  const [own, rest] = split(props, [
    "side",
    "variant",
    "collapsible",
    "showMobileCloseButton",
    "mobileTitle",
    "role",
    "accessibilityLabel",
    "accessibilityState",
    "testID",
    "class",
    "style",
    "children",
  ]);
  const ctx = SidebarContext();
  if (!ctx) {
    throw new Error("Sidebar must be used within a SidebarProvider.");
  }

  const side = (): SidebarSide => own.side ?? "left";
  const variant = (): SidebarVariant => own.variant ?? "sidebar";
  const collapsible = (): SidebarCollapsible => own.collapsible ?? "offcanvas";

  effect(() => {
    ctx.setActiveVariant(variant());
  });

  const isIconCollapsed = (): boolean =>
    !ctx.isMobile() && collapsible() === "icon" && ctx.state() === "collapsed";
  const isOffcanvasCollapsed = (): boolean =>
    !ctx.isMobile() && collapsible() === "offcanvas" && ctx.state() === "collapsed";
  const hasMobileCloseButton = (): boolean =>
    collapsible() !== "none" && ctx.isMobile() && (own.showMobileCloseButton ?? true);

  const instanceCtx: SidebarInstanceContextValue = {
    side,
    variant,
    collapsible,
    isIconCollapsed,
    hasMobileCloseButton,
  };

  let frame: ViewRef | undefined;
  let previousOpen = ctx.open();
  const frameWidth = signal(256);
  const concealed = signal(isOffcanvasCollapsed());
  effect(() => {
    const open = ctx.open();
    const offscreen = isOffcanvasCollapsed();
    const animate =
      !ctx.isMobile() && collapsible() !== "none" && !reduceMotion() && open !== previousOpen;
    previousOpen = open;
    if (animate) frame?.animateLayout(SIDEBAR_MOTION);
    if (offscreen && animate) {
      const timer = setTimeout(() => concealed.set(true), SIDEBAR_MOTION.duration);
      cleanup(() => clearTimeout(timer));
    } else {
      concealed.set(offscreen);
    }
  });

  const offcanvasStyle = (): ViewStyle | undefined => {
    if (!isOffcanvasCollapsed()) return undefined;
    return side() === "left" ? { marginStart: -frameWidth() } : { marginEnd: -frameWidth() };
  };

  const desktopClasses = (): string => {
    const framed = collapsible() !== "none" && variant() !== "sidebar";
    return cn(
      "relative flex flex-col shrink-0 bg-secondary text-foreground border-border",
      framed ? "m-2 w-60" : "w-64",
      framed && variant() === "floating" && "rounded-(--radius) border-2",
      !framed && collapsible() !== "none" && (side() === "left" ? "border-e-2" : "border-s-2"),
      isIconCollapsed() && (framed ? "w-[50px]" : "w-12"),
      framed && isIconCollapsed() && (side() === "left" ? "me-1.5" : "ms-1.5"),
      concealed() && "invisible",
      own.class,
    );
  };

  return (
    <SidebarInstanceContext.Provider value={instanceCtx}>
      {() => {
        if (collapsible() !== "none" && ctx.isMobile()) {
          return (
            <Sheet open={ctx.openMobile()} onOpenChange={ctx.setOpenMobile}>
              <SheetContent
                side={side()}
                showCloseButton={own.showMobileCloseButton ?? true}
                accessibilityLabel={own.accessibilityLabel ?? own.mobileTitle ?? "Sidebar"}
                style={own.style}
                class={cn("w-72 bg-secondary p-0 text-foreground gap-0", own.class)}
              >
                <View testID={own.testID} role={own.role} {...rest} class="flex-1 flex flex-col">
                  {own.children}
                </View>
              </SheetContent>
            </Sheet>
          );
        }

        return (
          <View
            ref={(node) => { frame = node; }}
            class={cn("shrink-0 flex-row", isOffcanvasCollapsed() && "pointer-events-none")}
            onLayout={({ bounds }) => frameWidth.set(bounds.size.width)}
            style={offcanvasStyle()}
            accessibilityElementsHidden={isOffcanvasCollapsed()}
          >
            <View
              role={own.role ?? "region"}
              accessibilityLabel={own.accessibilityLabel ?? "Sidebar"}
              testID={own.testID}
              {...rest}
              style={own.style}
              accessibilityState={
                collapsible() === "none"
                  ? own.accessibilityState
                  : { expanded: ctx.state() === "expanded", ...own.accessibilityState }
              }
              class={desktopClasses()}
            >
              {own.children}
            </View>
          </View>
        );
      }}
    </SidebarInstanceContext.Provider>
  );
}

/** Neobrutalist toggle button for opening and collapsing the enclosing `Sidebar`. */
export function SidebarTrigger(props: SidebarTriggerProps) {
  const [own, rest] = split(props, [
    "icon",
    "variant",
    "size",
    "class",
    "accessibilityLabel",
    "expanded",
    "onPress",
    "children",
  ]);
  const ctx = useSidebar();

  return (
    <Button
      {...rest}
      variant={own.variant ?? "noShadow"}
      size={own.size ?? "icon"}
      class={cn(own.size === undefined && "size-7", own.class)}
      accessibilityLabel={own.accessibilityLabel ?? "Toggle Sidebar"}
      expanded={
        own.expanded !== undefined
          ? own.expanded
          : ctx.isMobile()
            ? ctx.openMobile()
            : ctx.open()
      }
      onPress={() => {
        ctx.toggleSidebar();
        own.onPress?.();
      }}
    >
      {own.children !== undefined
        ? own.children
        : own.icon !== undefined
          ? own.icon
          : <Icon icon={PanelLeft} size={16} />}
    </Button>
  );
}

/** Thin pressable edge strip docked along the inner boundary of `Sidebar` to toggle collapse. */
export function SidebarRail(props: SidebarRailProps) {
  const [own, rest] = split(props, [
    "accessibilityLabel",
    "expanded",
    "onPress",
    "class",
    "style",
    "children",
  ]);
  const ctx = useSidebar();
  const sidebarCtx = SidebarInstanceContext();

  return (
    <BaseButton
      {...rest}
      accessibilityLabel={own.accessibilityLabel ?? "Toggle Sidebar"}
      expanded={own.expanded !== undefined ? own.expanded : ctx.open()}
      style={mergeStyleProps(mergeStyleProps(PRESS_TRANSITION_STYLE, RAIL_Z_STYLE), own.style)}
      class={cn(
        "absolute top-0 bottom-0 w-2 bg-transparent hover:bg-primary/25 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50",
        sidebarCtx.side() === "left" ? "right-0" : "left-0",
        sidebarCtx.collapsible() === "none" && "hidden",
        own.class,
      )}
      onPress={() => {
        ctx.toggleSidebar();
        own.onPress?.();
      }}
    >
      {own.children}
    </BaseButton>
  );
}

/** Main workspace region paired beside `Sidebar`; automatically frames itself when `variant="inset"`. */
export function SidebarInset(props: SidebarInsetProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const ctx = SidebarContext();

  const isInset = (): boolean =>
    ctx !== null && !ctx.isMobile() && ctx.activeVariant() === "inset";

  return (
    <View
      {...rest}
      class={cn(
        "flex-1 flex flex-col min-w-0 bg-secondary text-foreground",
        isInset() &&
          "m-2 rounded-(--radius) shadow-sm",
        own.class,
      )}
    >
      {own.children}
    </View>
  );
}

/** Compact search input styled for `SidebarHeader` and hidden when collapsed to icon mode. */
export function SidebarInput(props: SidebarInputProps) {
  const [own, rest] = split(props, ["class"]);
  const sidebarCtx = SidebarInstanceContext();

  return (
    <Input
      {...rest}
      class={cn(
        "h-9 w-full bg-secondary shadow-none",
        sidebarCtx.isIconCollapsed() && "hidden",
        own.class,
      )}
    />
  );
}

function SidebarEdge(props: SidebarHeaderProps & { footer?: boolean }) {
  const [own, rest] = split(props, ["footer", "collapsedContent", "class", "children"]);
  const sidebarCtx = SidebarInstanceContext();

  return (
    <>
      <View
        {...rest}
        class={cn(
          "flex flex-col gap-2 p-2",
          own.footer && "mt-auto",
          !own.footer && sidebarCtx.hasMobileCloseButton() && "pe-14",
          own.class,
          sidebarCtx.isIconCollapsed() && "hidden",
        )}
      >
        {own.children}
      </View>
      <If when={sidebarCtx.isIconCollapsed()}>
        {() => {
          const compact = own.collapsedContent;
          return compact == null ? null : (
            <View class={cn("h-12 w-full items-center justify-center", own.footer && "mt-auto")}>
              {compact}
            </View>
          );
        }}
      </If>
    </>
  );
}

export function SidebarHeader(props: SidebarHeaderProps) {
  return <SidebarEdge {...props} />;
}

export function SidebarFooter(props: SidebarFooterProps) {
  return <SidebarEdge {...props} footer />;
}

/** Crisp `2px` horizontal rule separating `Sidebar` groups. */
export function SidebarSeparator(props: SidebarSeparatorProps) {
  const [own, rest] = split(props, ["role", "class"]);
  const sidebarCtx = SidebarInstanceContext();

  return (
    <View
      role={own.role ?? "none"}
      {...rest}
      class={cn(
        "mx-2 my-1 h-0.5 bg-border",
        sidebarCtx.isIconCollapsed() && "mx-1",
        own.class,
      )}
    />
  );
}

export function SidebarContent(props: SidebarContentProps) {
  const [own, rest] = split(props, ["class", "contentClass", "children"]);
  const sidebarCtx = SidebarInstanceContext();

  return (
    <Scroll
      {...rest}
      class={cn("flex-1 min-h-0", own.class)}
      contentClass={cn(
        "flex flex-col gap-2 p-2",
        sidebarCtx.isIconCollapsed() && "items-center px-0",
        own.contentClass,
      )}
    >
      {own.children}
    </Scroll>
  );
}

/** Section container inside `SidebarContent`. */
export function SidebarGroup(props: SidebarGroupProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const sidebarCtx = SidebarInstanceContext();

  return (
    <View
      {...rest}
      class={cn(
        "relative flex flex-col w-full p-1",
        sidebarCtx.isIconCollapsed() && "items-center p-0",
        own.class,
      )}
    >
      {own.children}
    </View>
  );
}

/** Uppercase section heading inside `SidebarGroup` (hidden when collapsed in `icon` mode). */
export function SidebarGroupLabel(props: SidebarGroupLabelProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const sidebarCtx = SidebarInstanceContext();

  return (
    <View
      {...rest}
      class={cn(
        "flex flex-row items-center h-8 px-2 text-xs font-bold tracking-wider uppercase text-foreground",
        sidebarCtx.isIconCollapsed() && "hidden",
        own.class,
      )}
    >
      {wrapPrimitiveTextChildren(
        own.children,
        "text-xs font-bold tracking-wider uppercase text-foreground",
      )}
    </View>
  );
}

/** Top-right square action button inside `SidebarGroup` (hidden when collapsed in `icon` mode). */
export function SidebarGroupAction(props: SidebarGroupActionProps) {
  const [own, rest] = split(props, ["class", "style", "children"]);
  const sidebarCtx = SidebarInstanceContext();

  return (
    <BaseButton
      {...rest}
      style={mergeStyleProps(PRESS_TRANSITION_STYLE, own.style)}
      class={cn(
        "absolute top-1.5 end-1.5 size-6 flex items-center justify-center rounded-(--radius) border-2 border-transparent text-foreground hover:border-border hover:bg-primary hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50",
        sidebarCtx.isIconCollapsed() && "hidden",
        own.class,
      )}
    >
      {own.children}
    </BaseButton>
  );
}

/** Container for menu lists or custom content inside `SidebarGroup`. */
export function SidebarGroupContent(props: SidebarGroupContentProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const sidebarCtx = SidebarInstanceContext();

  return (
    <View
      {...rest}
      class={cn(
        "flex flex-col w-full gap-1",
        sidebarCtx.isIconCollapsed() && "items-center",
        own.class,
      )}
    >
      {own.children}
    </View>
  );
}

/** Vertical navigation menu list (`role="list"`). */
export function SidebarMenu(props: SidebarMenuProps) {
  const [own, rest] = split(props, ["role", "class", "children"]);
  const sidebarCtx = SidebarInstanceContext();

  return (
    <View
      role={own.role ?? "list"}
      {...rest}
      class={cn(
        "flex flex-col w-full gap-1",
        sidebarCtx.isIconCollapsed() && "items-center",
        own.class,
      )}
    >
      {own.children}
    </View>
  );
}

/** Single row container inside `SidebarMenu` hosting `SidebarMenuButton` and optional actions/badges/submenus. */
export function SidebarMenuItem(props: SidebarMenuItemProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const sidebarCtx = SidebarInstanceContext();

  return (
    <View
      {...rest}
      class={cn(
        "group relative flex flex-col w-full",
        sidebarCtx.isIconCollapsed() && "items-center",
        own.class,
      )}
    >
      {own.children}
    </View>
  );
}

/**
 * Interactive navigation row button inside `SidebarMenuItem`.
 * Compacts to a square `32x32` icon trigger and attaches `Tooltip` automatically when collapsed in `icon` mode.
 */
export function SidebarMenuButton(props: SidebarMenuButtonProps) {
  const [own, rest] = split(props, [
    "isActive",
    "icon",
    "variant",
    "size",
    "tooltip",
    "tooltipTestID",
    "accessibilityLabel",
    "class",
    "style",
    "children",
  ]);
  const sidebarCtx = SidebarInstanceContext();

  const resolvedTooltip = (): JSX.Element | undefined => {
    if (!sidebarCtx.isIconCollapsed() || own.tooltip === undefined) {
      return undefined;
    }
    if (typeof own.tooltip === "string" || typeof own.tooltip === "number") {
      return (
        <Tooltip
          testID={own.tooltipTestID}
          placement={sidebarCtx.side() === "left" ? "right" : "left"}
        >
          {String(own.tooltip)}
        </Tooltip>
      );
    }
    return own.tooltip;
  };

  const resolvedAccessibilityLabel = (): string | null | undefined => {
    if (own.accessibilityLabel !== undefined) {
      return own.accessibilityLabel;
    }
    if (sidebarCtx.isIconCollapsed() && typeof own.tooltip === "string") {
      return own.tooltip;
    }
    return undefined;
  };

  return (
    <BaseButton
      {...rest}
      selected={own.isActive}
      accessibilityLabel={resolvedAccessibilityLabel()}
      tooltip={resolvedTooltip()}
      style={own.style}
      class={sidebarMenuButtonVariants({
        variant: own.variant,
        size: own.size,
        isActive: own.isActive,
        class: cn(
          own.class,
          sidebarCtx.isIconCollapsed() && "size-8 p-0 gap-0 justify-center",
        ),
      })}
    >
      {() => {
        const icon = own.icon;
        if (sidebarCtx.isIconCollapsed()) {
          if (icon !== undefined) return icon;
          const children = resolveRenderableChildren(own.children);
          const leading = Array.isArray(children) ? children[0] : children;
          return typeof leading === "object" ? leading : null;
        }
        return [icon, wrapPrimitiveTextChildren(own.children, "font-medium")];
      }}
    </BaseButton>
  );
}

/** Secondary trailing action button inside `SidebarMenuItem` (hidden when collapsed in `icon` mode). */
export function SidebarMenuAction(props: SidebarMenuActionProps) {
  const [own, rest] = split(props, ["showOnHover", "class", "style", "children"]);
  const sidebarCtx = SidebarInstanceContext();

  return (
    <BaseButton
      {...rest}
      style={mergeStyleProps(PRESS_TRANSITION_STYLE, own.style)}
      class={cn(
        "absolute top-1.5 end-1.5 size-6 flex items-center justify-center rounded-(--radius) border-2 border-transparent text-foreground hover:border-border hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50",
        own.showOnHover &&
          "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 hover:opacity-100 focus-visible:opacity-100",
        sidebarCtx.isIconCollapsed() && "hidden",
        own.class,
      )}
    >
      {own.children}
    </BaseButton>
  );
}

/** Compact Neobrutalist count/status badge anchored inside `SidebarMenuItem` (hidden when collapsed in `icon` mode). */
export function SidebarMenuBadge(props: SidebarMenuBadgeProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const sidebarCtx = SidebarInstanceContext();

  return (
    <View
      {...rest}
      class={cn(
        "absolute top-2 end-2 h-5 min-w-5 px-1.5 flex flex-row items-center justify-center rounded-(--radius) border-2 border-border bg-secondary text-xs font-bold text-foreground",
        sidebarCtx.isIconCollapsed() && "hidden",
        own.class,
      )}
    >
      {wrapPrimitiveTextChildren(own.children, "text-xs font-bold text-foreground")}
    </View>
  );
}

/** Loading placeholder row matching `SidebarMenuButton` geometry. */
export function SidebarMenuSkeleton(props: SidebarMenuSkeletonProps) {
  const [own, rest] = split(props, ["showIcon", "class"]);
  const sidebarCtx = SidebarInstanceContext();

  return (
    <View
      {...rest}
      class={cn(
        "h-9 px-2.5 flex flex-row items-center gap-2.5 rounded-(--radius)",
        sidebarCtx.isIconCollapsed() && "justify-center px-0",
        own.class,
      )}
    >
      <If when={Boolean(own.showIcon)}>
        <Skeleton class="size-4 shrink-0 rounded-(--radius)" />
      </If>
      <Skeleton
        class={cn("h-4 flex-1 max-w-36", sidebarCtx.isIconCollapsed() && "hidden")}
      />
    </View>
  );
}

/** Indented submenu container with a `2px` leading border inside `SidebarMenuItem`. */
export function SidebarMenuSub(props: SidebarMenuSubProps) {
  const [own, rest] = split(props, ["role", "class", "children"]);
  const sidebarCtx = SidebarInstanceContext();

  return (
    <View
      role={own.role ?? "list"}
      {...rest}
      class={cn(
        "ms-3.5 ps-2.5 py-0.5 flex flex-col gap-1 border-s-2 border-border",
        sidebarCtx.isIconCollapsed() && "hidden",
        own.class,
      )}
    >
      {own.children}
    </View>
  );
}

/** Single item container inside `SidebarMenuSub`. */
export function SidebarMenuSubItem(props: SidebarMenuSubItemProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <View {...rest} class={cn("flex flex-col w-full", own.class)}>
      {own.children}
    </View>
  );
}

/** Interactive navigation link button inside `SidebarMenuSubItem`. */
export function SidebarMenuSubButton(props: SidebarMenuSubButtonProps) {
  const [own, rest] = split(props, [
    "size",
    "isActive",
    "class",
    "style",
    "children",
  ]);
  const size = () => own.size ?? "md";

  return (
    <BaseButton
      {...rest}
      selected={own.isActive}
      style={mergeStyleProps(PRESS_TRANSITION_STYLE, own.style)}
      class={cn(
        "flex flex-row items-center justify-start gap-2 w-full overflow-hidden rounded-(--radius) border-2 px-2.5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50",
        size() === "sm" ? "h-7 text-xs" : "h-8 text-sm",
        own.isActive
          ? "border-border bg-primary text-primary-foreground"
          : "border-transparent bg-transparent text-foreground font-medium hover:border-border hover:bg-secondary",
        own.class,
      )}
    >
      {wrapPrimitiveTextChildren(
        own.children,
        cn(
          "font-medium",
          size() === "sm" ? "text-xs" : "text-sm",
          own.isActive ? "text-primary-foreground font-bold" : "text-foreground",
        ),
      )}
    </BaseButton>
  );
}
