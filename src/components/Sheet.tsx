import {
  cleanup,
  context,
  effect,
  signal,
  split,
  Text,
  View,
  type JSX,
  type TextProps,
  type ViewProps,
  type ViewStyle,
} from "nsh";
import {
  Button as BaseButton,
  Sheet as BaseSheet,
  type OpenChangeReason,
  type SheetDetent,
  type SheetProps as BaseSheetProps,
} from "nsh/base";
import { Icon } from "nsh-icon";
import { X } from "nsh-icon-lucide";
import { cn } from "../cn";
import { mergeStyleProps } from "../internal/style";
import { Button, type ButtonProps } from "./Button";

export type SheetSide = "top" | "bottom" | "left" | "right";
export type { SheetDetent };

export interface SheetProps extends ViewProps {
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state for uncontrolled mode (default `false`). */
  defaultOpen?: boolean;
  /** Called when the sheet opens or closes. */
  onOpenChange?: (open: boolean) => void;
}

export interface SheetTriggerProps extends ButtonProps {}
export interface SheetCloseProps extends ButtonProps {}

export interface SheetContentProps extends Omit<BaseSheetProps, "side"> {
  /** Edge of the screen the sheet docks to (default `"right"`). */
  side?: SheetSide;
  /** Render the top-right dismiss button inside the sheet (default `true`). */
  showCloseButton?: boolean;
  /** Override the default `X` Chrome Icon inside the close button. */
  closeIcon?: JSX.Element;
  /** Accessible label for the close button (default `"Close"`). */
  closeButtonAccessibilityLabel?: string;
  /** Optional testID for the close button. */
  closeButtonTestID?: string;
  /** Additional Tailwind classes for the close button. */
  closeButtonClass?: string;
}

export interface SheetHeaderProps extends ViewProps {}
export interface SheetFooterProps extends ViewProps {}
export interface SheetTitleProps extends TextProps {}
export interface SheetDescriptionProps extends TextProps {}

interface SheetContextValue {
  managed: boolean;
  open: () => boolean;
  setOpen: (next: boolean) => void;
  title: () => string | undefined;
  setTitle: (next: string | undefined) => void;
}

interface SheetContentContextValue {
  showCloseButton: () => boolean;
}

const SheetContext = context<SheetContextValue>({
  managed: false,
  open: () => false,
  setOpen: () => {},
  title: () => undefined,
  setTitle: () => {},
});

const SheetContentContext = context<SheetContentContextValue>({
  showCloseButton: () => false,
});

const CONTENT_BASE_CLASSES =
  "relative flex flex-col bg-background text-foreground border-border p-6 gap-4";

const SIDE_CLASSES: Record<SheetSide, string> = {
  right: "border-l-2 w-80 max-w-full",
  left: "border-r-2 w-80 max-w-full",
  top: "border-b-2 w-full",
  bottom: "border-t-2 w-full",
};

const CLOSE_BUTTON_CLASSES =
  "absolute top-4 end-4 flex size-8 items-center justify-center rounded-(--radius) border-2 border-border bg-secondary text-foreground shadow-[2px_2px_0_0_var(--border)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none active:translate-x-[2px] active:translate-y-[2px] active:shadow-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50";

// Scope displacement transitions away from `background-color` so palette switches snap immediately,
// and keep the top-right close button above content while matching top-to-bottom Tab order.
const CLOSE_BUTTON_STYLE: ViewStyle = {
  transitionProperty: "transform, box-shadow",
  transitionDuration: 150,
  zIndex: 10,
};

function extractTextContent(children: JSX.Element): string | undefined {
  if (typeof children === "string" || typeof children === "number") {
    const text = String(children).trim();
    return text.length > 0 ? text : undefined;
  }
  if (Array.isArray(children)) {
    const parts = children
      .map((child) => extractTextContent(child))
      .filter((part): part is string => Boolean(part));
    return parts.length > 0 ? parts.join(" ") : undefined;
  }
  if (typeof children === "function") {
    return extractTextContent((children as () => JSX.Element)());
  }
  return undefined;
}

/** Compute Neobrutalism `SheetContent` panel Tailwind classes for a given edge side. */
export function sheetContentVariants(options?: {
  side?: SheetSide;
  class?: string;
}): string {
  const side = options?.side ?? "right";
  return cn(CONTENT_BASE_CLASSES, SIDE_CLASSES[side], options?.class);
}

/** Root edge-docked sheet container managing controlled and uncontrolled open state. */
export function Sheet(props: SheetProps) {
  const [own, rest] = split(props, [
    "open",
    "defaultOpen",
    "onOpenChange",
    "class",
    "children",
  ]);
  const internalOpen = signal<boolean>(own.defaultOpen ?? false);
  const titleText = signal<string | undefined>(undefined);
  const isOpen = () => (own.open !== undefined ? own.open : internalOpen());

  const setOpen = (next: boolean) => {
    if (next === isOpen()) {
      return;
    }
    if (own.open === undefined) {
      internalOpen.set(next);
    }
    own.onOpenChange?.(next);
  };

  return (
    <SheetContext.Provider
      value={{
        managed: true,
        open: isOpen,
        setOpen,
        title: titleText,
        setTitle: (next) => titleText.set(next),
      }}
    >
      <View {...rest} class={cn(own.class)}>
        {own.children}
      </View>
    </SheetContext.Provider>
  );
}

/** Interactive trigger button that opens its enclosing `Sheet`. */
export function SheetTrigger(props: SheetTriggerProps) {
  const [own, rest] = split(props, [
    "variant",
    "hasPopup",
    "expanded",
    "disabled",
    "onPress",
  ]);
  const ctx = SheetContext();

  return (
    <Button
      {...rest}
      variant={own.variant ?? "default"}
      hasPopup={own.hasPopup ?? true}
      expanded={own.expanded !== undefined ? own.expanded : ctx.open()}
      disabled={own.disabled}
      onPress={() => {
        if (own.disabled) {
          return;
        }
        ctx.setOpen(true);
        own.onPress?.();
      }}
    />
  );
}

/** Interactive button that closes its enclosing `Sheet`. */
export function SheetClose(props: SheetCloseProps) {
  const [own, rest] = split(props, ["variant", "disabled", "onPress"]);
  const ctx = SheetContext();

  return (
    <Button
      {...rest}
      variant={own.variant ?? "neutral"}
      disabled={own.disabled}
      onPress={() => {
        if (own.disabled) {
          return;
        }
        ctx.setOpen(false);
        own.onPress?.();
      }}
    />
  );
}

/** Edge-docked modal sheet panel over `nsh/base` `Sheet`. */
export function SheetContent(props: SheetContentProps) {
  const [own, rest] = split(props, [
    "side",
    "showCloseButton",
    "closeIcon",
    "closeButtonAccessibilityLabel",
    "closeButtonTestID",
    "closeButtonClass",
    "open",
    "defaultOpen",
    "autoFocus",
    "onOpenChange",
    "accessibilityLabel",
    "popupClass",
    "popupStyle",
    "backdropClass",
    "class",
    "style",
    "children",
  ]);
  const ctx = SheetContext();

  const side = (): SheetSide => own.side ?? "right";
  const showCloseButton = () => own.showCloseButton ?? true;
  const isManagedByRoot = () => ctx.managed && own.open === undefined;
  const resolvedOpen = () => (isManagedByRoot() ? ctx.open() : own.open);
  const resolvedAccessibilityLabel = () =>
    own.accessibilityLabel !== undefined ? own.accessibilityLabel : ctx.title();

  const handleOpenChange = (event: { open: boolean; reason: OpenChangeReason }) => {
    if (isManagedByRoot()) {
      ctx.setOpen(event.open);
    }
    own.onOpenChange?.(event);
  };

  return (
    <SheetContentContext.Provider value={{ showCloseButton }}>
      <BaseSheet
        {...rest}
        open={resolvedOpen()}
        defaultOpen={isManagedByRoot() ? undefined : own.defaultOpen}
        side={side()}
        autoFocus={own.autoFocus ?? true}
        accessibilityLabel={resolvedAccessibilityLabel()}
        backdropClass={
          own.backdropClass === null ? null : cn("bg-black/80", own.backdropClass)
        }
        popupClass={sheetContentVariants({
          side: side(),
          class: cn(own.class, own.popupClass),
        })}
        popupStyle={mergeStyleProps(own.style, own.popupStyle)}
        onOpenChange={handleOpenChange}
      >
        <If when={showCloseButton()}>
          <BaseButton
            testID={own.closeButtonTestID}
            accessibilityLabel={own.closeButtonAccessibilityLabel ?? "Close"}
            style={CLOSE_BUTTON_STYLE}
            class={cn(CLOSE_BUTTON_CLASSES, own.closeButtonClass)}
            onPress={() => {
              if (isManagedByRoot()) {
                ctx.setOpen(false);
              } else {
                own.onOpenChange?.({ open: false, reason: "cancel" });
              }
            }}
          >
            {own.closeIcon ?? <Icon icon={X} size={16} />}
          </BaseButton>
        </If>
        {own.children}
      </BaseSheet>
    </SheetContentContext.Provider>
  );
}

/** Header section inside `SheetContent`. */
export function SheetHeader(props: SheetHeaderProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const contentCtx = SheetContentContext();

  return (
    <View
      {...rest}
      class={cn("flex flex-col gap-1.5", contentCtx.showCloseButton() && "pe-10", own.class)}
    >
      {own.children}
    </View>
  );
}

/** Footer action bar inside `SheetContent`. */
export function SheetFooter(props: SheetFooterProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <View
      {...rest}
      class={cn(
        "mt-auto flex flex-row flex-wrap items-center justify-end gap-3 pt-2",
        own.class,
      )}
    >
      {own.children}
    </View>
  );
}

/** Bold title heading inside `SheetHeader`. */
export function SheetTitle(props: SheetTitleProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const ctx = SheetContext();

  effect(() => {
    ctx.setTitle(extractTextContent(own.children));
  });
  cleanup(() => {
    ctx.setTitle(undefined);
  });

  return (
    <Text
      {...rest}
      class={cn("text-lg font-bold leading-snug tracking-tight text-foreground", own.class)}
    >
      {own.children}
    </Text>
  );
}

/** Secondary description copy inside `SheetHeader`. */
export function SheetDescription(props: SheetDescriptionProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <Text
      {...rest}
      class={cn("text-sm font-medium leading-relaxed text-foreground", own.class)}
    >
      {own.children}
    </Text>
  );
}
