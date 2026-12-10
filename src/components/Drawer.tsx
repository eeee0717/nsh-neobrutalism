import {
  context,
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
  Sheet as BaseSheet,
  type OpenChangeReason,
  type SheetDetent,
  type SheetProps as BaseSheetProps,
} from "nsh/base";
import { cn } from "../cn";
import {
  createModalState,
  DEFAULT_MODAL_CONTEXT_VALUE,
  ModalCloseButton,
  useModalTextRegistration,
  type ModalContextValue,
} from "../internal/modal";
import { mergeStyleProps } from "../internal/style";
import { Button, type ButtonProps } from "./Button";

export type DrawerSide = "top" | "bottom" | "left" | "right";
export type { SheetDetent };

export interface DrawerProps extends ViewProps {
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state for uncontrolled mode (default `false`). */
  defaultOpen?: boolean;
  /** Called when the drawer opens or closes. */
  onOpenChange?: (open: boolean) => void;
}

export interface DrawerTriggerProps extends ButtonProps {}
export interface DrawerCloseProps extends ButtonProps {}
export interface DrawerSwipeHandleProps extends ViewProps {}

export interface DrawerContentVariantsOptions {
  /** Edge of the screen the drawer docks to (default `"bottom"`). */
  side?: DrawerSide;
  /** Additional Tailwind classes appended last. */
  class?: string;
}

export interface DrawerContentProps extends Omit<BaseSheetProps, "side"> {
  /** Edge of the screen the drawer docks to (default `"bottom"`). */
  side?: DrawerSide;
  /** Render the top-right dismiss button inside the drawer (default `false`). */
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

export interface DrawerHeaderProps extends ViewProps {}
export interface DrawerFooterProps extends ViewProps {}
export interface DrawerTitleProps extends TextProps {}
export interface DrawerDescriptionProps extends TextProps {}

interface DrawerContentContextValue {
  showCloseButton: () => boolean;
  hasDetents: () => boolean;
}

const DrawerContext = context<ModalContextValue>(DEFAULT_MODAL_CONTEXT_VALUE);

const DrawerContentContext = context<DrawerContentContextValue>({
  showCloseButton: () => false,
  hasDetents: () => false,
});

const CONTENT_BASE_CLASSES =
  "relative flex flex-col bg-background text-foreground border-border p-6 gap-4";

const SIDE_CLASSES: Record<DrawerSide, string> = {
  bottom: "border-t-2 w-full",
  top: "border-b-2 w-full",
  left: "border-r-2 w-80 max-w-full",
  right: "border-l-2 w-80 max-w-full",
};

const GRABBER_CONTAINER_CLASSES =
  "mx-auto flex items-center justify-center rounded-(--radius) px-4 py-1.5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

// Keep the opt-in top-right close button above drawer content while matching top-to-bottom Tab order.
const DRAWER_CLOSE_BUTTON_Z_STYLE: ViewStyle = {
  zIndex: 10,
};

/** Compute Neobrutalism `DrawerContent` panel Tailwind classes for a given edge side. */
export function drawerContentVariants(options?: DrawerContentVariantsOptions): string {
  const side = options?.side ?? "bottom";
  return cn(CONTENT_BASE_CLASSES, SIDE_CLASSES[side], options?.class);
}

/** Root edge-docked drawer container managing controlled and uncontrolled open state. */
export function Drawer(props: DrawerProps) {
  const [own, rest] = split(props, [
    "open",
    "defaultOpen",
    "onOpenChange",
    "class",
    "children",
  ]);
  const state = createModalState({
    open: () => own.open,
    defaultOpen: own.defaultOpen,
    onOpenChange: (next) => own.onOpenChange?.(next),
  });

  return (
    <DrawerContext.Provider value={state}>
      <View {...rest} class={cn(own.class)}>
        {own.children}
      </View>
    </DrawerContext.Provider>
  );
}

/** Interactive trigger button that opens its enclosing `Drawer`. */
export function DrawerTrigger(props: DrawerTriggerProps) {
  const [own, rest] = split(props, [
    "variant",
    "hasPopup",
    "expanded",
    "disabled",
    "onPress",
  ]);
  const ctx = DrawerContext();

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

/** Interactive button that closes its enclosing `Drawer`. */
export function DrawerClose(props: DrawerCloseProps) {
  const [own, rest] = split(props, ["variant", "disabled", "onPress"]);
  const ctx = DrawerContext();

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

/** Centered Neobrutalism pill handle rendered inside `DrawerContent`'s top grabber frame. */
export function DrawerSwipeHandle(props: DrawerSwipeHandleProps) {
  const [own, rest] = split(props, ["class"]);

  return (
    <View
      {...rest}
      class={cn("mx-auto h-2 w-24 rounded-full bg-border", own.class)}
    />
  );
}

/** Edge-docked modal drawer panel over `nsh/base` `Sheet` with bottom-first defaults. */
export function DrawerContent(props: DrawerContentProps) {
  const [own, rest] = split(props, [
    "side",
    "closeOnSwipe",
    "grabber",
    "grabberClass",
    "grabberContent",
    "grabberAccessibilityLabel",
    "detents",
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
  const ctx = DrawerContext();
  const localOpen = signal<boolean>(own.defaultOpen ?? false);
  const localTitle = signal<string | undefined>(undefined);

  const side = (): DrawerSide => own.side ?? "bottom";
  const showCloseButton = () => own.showCloseButton ?? false;
  const hasDetents = () => Boolean(own.detents && own.detents.length > 0);
  const isControlledOnContent = () => own.open !== undefined && own.open !== null;

  const resolvedOpen = (): boolean => {
    if (isControlledOnContent()) {
      return Boolean(own.open);
    }
    if (ctx.managed) {
      return ctx.open();
    }
    return localOpen();
  };

  const resolvedAccessibilityLabel = () =>
    own.accessibilityLabel !== undefined
      ? own.accessibilityLabel
      : ctx.managed
        ? ctx.titleText()
        : localTitle();

  const requestClose = () => {
    if (isControlledOnContent()) {
      own.onOpenChange?.({ open: false, reason: "cancel" });
      return;
    }
    if (ctx.managed) {
      ctx.setOpen(false);
      return;
    }
    if (localOpen()) {
      localOpen.set(false);
      own.onOpenChange?.({ open: false, reason: "cancel" });
    }
  };

  const handleOpenChange = (event: { open: boolean; reason: OpenChangeReason }) => {
    if (isControlledOnContent()) {
      own.onOpenChange?.(event);
      return;
    }
    if (ctx.managed) {
      ctx.setOpen(event.open);
    } else {
      localOpen.set(event.open);
    }
    own.onOpenChange?.(event);
  };

  const contentDrawerCtx: ModalContextValue = {
    managed: true,
    open: resolvedOpen,
    setOpen: (next) => {
      if (!next) {
        requestClose();
        return;
      }
      if (isControlledOnContent()) {
        own.onOpenChange?.({ open: true, reason: "triggerPress" });
        return;
      }
      if (ctx.managed) {
        ctx.setOpen(true);
        return;
      }
      if (!localOpen()) {
        localOpen.set(true);
        own.onOpenChange?.({ open: true, reason: "triggerPress" });
      }
    },
    titleText: () => (ctx.managed ? ctx.titleText() : localTitle()),
    setTitleText: (next) => {
      if (ctx.managed) {
        ctx.setTitleText(next);
      } else {
        localTitle.set(next);
      }
    },
    descriptionText: ctx.descriptionText,
    setDescriptionText: ctx.setDescriptionText,
  };

  return (
    <DrawerContext.Provider value={contentDrawerCtx}>
      <DrawerContentContext.Provider value={{ showCloseButton, hasDetents }}>
        <BaseSheet
          {...rest}
          open={resolvedOpen()}
          defaultOpen={undefined}
          side={side()}
          detents={own.detents}
          closeOnSwipe={own.closeOnSwipe ?? true}
          grabber={own.grabber ?? side() === "bottom"}
          grabberClass={
            own.grabberClass === null
              ? null
              : cn(GRABBER_CONTAINER_CLASSES, own.grabberClass)
          }
          grabberContent={
            own.grabberContent !== undefined ? (
              own.grabberContent
            ) : (
              <DrawerSwipeHandle />
            )
          }
          grabberAccessibilityLabel={
            own.grabberAccessibilityLabel === null
              ? null
              : (own.grabberAccessibilityLabel ?? "Resize drawer")
          }
          autoFocus={own.autoFocus ?? true}
          accessibilityLabel={resolvedAccessibilityLabel()}
          backdropClass={
            own.backdropClass === null ? null : cn("bg-black/80", own.backdropClass)
          }
          popupClass={drawerContentVariants({
            side: side(),
            class: cn(own.class, own.popupClass),
          })}
          popupStyle={mergeStyleProps(own.style, own.popupStyle)}
          onOpenChange={handleOpenChange}
        >
          <If when={showCloseButton()}>
            <ModalCloseButton
              testID={own.closeButtonTestID}
              accessibilityLabel={own.closeButtonAccessibilityLabel}
              icon={own.closeIcon}
              style={DRAWER_CLOSE_BUTTON_Z_STYLE}
              class={own.closeButtonClass}
              onPress={requestClose}
            />
          </If>
          {own.children}
        </BaseSheet>
      </DrawerContentContext.Provider>
    </DrawerContext.Provider>
  );
}

/** Header section inside `DrawerContent`. */
export function DrawerHeader(props: DrawerHeaderProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const contentCtx = DrawerContentContext();

  return (
    <View
      {...rest}
      class={cn("flex flex-col gap-1.5", contentCtx.showCloseButton() && "pe-10", own.class)}
    >
      {own.children}
    </View>
  );
}

/** Footer action bar inside `DrawerContent`. */
export function DrawerFooter(props: DrawerFooterProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const contentCtx = DrawerContentContext();

  return (
    <View
      {...rest}
      class={cn(
        // Detented `nsh/base` bottom sheets size to the largest detent and translate downward for
        // smaller detents, so `mt-auto` would push the footer off-screen below smaller detents.
        !contentCtx.hasDetents() && "mt-auto",
        "flex flex-row flex-wrap items-center justify-end gap-3 pt-2",
        own.class,
      )}
    >
      {own.children}
    </View>
  );
}

/** Bold title heading inside `DrawerHeader`. */
export function DrawerTitle(props: DrawerTitleProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const ctx = DrawerContext();

  useModalTextRegistration(() => own.children, ctx.titleText, ctx.setTitleText);

  return (
    <Text
      {...rest}
      class={cn("text-lg font-bold leading-snug tracking-tight text-foreground", own.class)}
    >
      {own.children}
    </Text>
  );
}

/** Secondary description copy inside `DrawerHeader`. */
export function DrawerDescription(props: DrawerDescriptionProps) {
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
