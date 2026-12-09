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

interface SheetContentContextValue {
  showCloseButton: () => boolean;
}

const SheetContext = context<ModalContextValue>(DEFAULT_MODAL_CONTEXT_VALUE);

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

// Keep the top-right close button above sheet content while matching top-to-bottom Tab order.
const SHEET_CLOSE_BUTTON_Z_STYLE: ViewStyle = {
  zIndex: 10,
};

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
  const state = createModalState({
    open: () => own.open,
    defaultOpen: own.defaultOpen,
    onOpenChange: (next) => own.onOpenChange?.(next),
  });

  return (
    <SheetContext.Provider value={state}>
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
  const localOpen = signal<boolean>(own.defaultOpen ?? false);
  const localTitle = signal<string | undefined>(undefined);

  const side = (): SheetSide => own.side ?? "right";
  const showCloseButton = () => own.showCloseButton ?? true;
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

  const contentSheetCtx: ModalContextValue = {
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
    <SheetContext.Provider value={contentSheetCtx}>
      <SheetContentContext.Provider value={{ showCloseButton }}>
        <BaseSheet
          {...rest}
          open={resolvedOpen()}
          defaultOpen={undefined}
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
            <ModalCloseButton
              testID={own.closeButtonTestID}
              accessibilityLabel={own.closeButtonAccessibilityLabel}
              icon={own.closeIcon}
              style={SHEET_CLOSE_BUTTON_Z_STYLE}
              class={own.closeButtonClass}
              onPress={requestClose}
            />
          </If>
          {own.children}
        </BaseSheet>
      </SheetContentContext.Provider>
    </SheetContext.Provider>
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
