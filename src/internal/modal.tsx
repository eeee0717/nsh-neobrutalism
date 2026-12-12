import {
  Animated,
  context,
  createAnimatedValue,
  effect,
  keyboardFrame,
  reduceMotion,
  safeArea,
  Scroll,
  signal,
  split,
  Text,
  View,
  windowSize,
  type JSX,
  type StyleProp,
  type TextProps,
  type ViewProps,
  type ViewStyle,
} from "nsh";
import {
  Button as BaseButton,
  Dialog as BaseDialog,
  Sheet as BaseSheet,
  type DialogProps as BaseDialogProps,
  type OpenChangeReason,
  type SheetDetent,
  type SheetProps as BaseSheetProps,
} from "nsh/base";
import { Icon } from "nsh-icon";
import { X } from "nsh-icon-lucide";
import { cn } from "../cn";
import { Button, type ButtonProps } from "../components/Button";
import { mergeStyleProps, PRESS_TRANSITION_STYLE } from "./style";
import { extractPlainText } from "./text";

export interface ModalContextValue {
  managed: boolean;
  open: () => boolean;
  setOpen: (next: boolean) => void;
  titleText: () => string | undefined;
  setTitleText: (next: string | undefined) => void;
  descriptionText: () => string | undefined;
  setDescriptionText: (next: string | undefined) => void;
}

export const DEFAULT_MODAL_CONTEXT_VALUE: ModalContextValue = {
  managed: false,
  open: () => false,
  setOpen: () => {},
  titleText: () => undefined,
  setTitleText: () => {},
  descriptionText: () => undefined,
  setDescriptionText: () => {},
};

export interface ModalStateOptions {
  open: () => boolean | undefined;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** Create controlled/uncontrolled modal open state plus title/description text slots. */
export function createModalState(options: ModalStateOptions): ModalContextValue {
  const internalOpen = signal<boolean>(options.defaultOpen ?? false);
  const titleText = signal<string | undefined>(undefined);
  const descriptionText = signal<string | undefined>(undefined);

  const isOpen = () => {
    const controlled = options.open();
    return controlled !== undefined ? controlled : internalOpen();
  };

  const setOpen = (next: boolean) => {
    if (next === isOpen()) {
      return;
    }
    if (options.open() === undefined) {
      internalOpen.set(next);
    }
    options.onOpenChange?.(next);
  };

  return {
    managed: true,
    open: isOpen,
    setOpen,
    titleText,
    setTitleText: (next) => titleText.set(next),
    descriptionText,
    setDescriptionText: (next) => descriptionText.set(next),
  };
}

export function useCenteredModalScale(open: () => boolean, enabled: () => boolean) {
  const scale = createAnimatedValue(open() ? 1 : 0.95);
  effect(() => {
    const expanded = open();
    if (!enabled() || reduceMotion()) {
      scale.set(1);
      return;
    }
    const animation = Animated.timing(scale, {
      toValue: expanded ? 1 : 0.95,
      duration: 200,
      easing: [0.4, 0, 0.2, 1],
    });
    animation.start();
    return () => { animation.stop(); };
  });
  return scale;
}

export interface CenteredModalTriggerInternalProps extends ButtonProps {
  ctx: ModalContextValue;
}

/** Shared trigger button wired to a centered modal `ModalContextValue`. */
export function CenteredModalTrigger(props: CenteredModalTriggerInternalProps) {
  const [own, rest] = split(props, ["ctx", "disabled", "hasPopup", "expanded", "onPress"]);
  const ctx = own.ctx;
  return (
    <Button
      {...rest}
      disabled={own.disabled}
      hasPopup={own.hasPopup ?? true}
      expanded={own.expanded !== undefined ? own.expanded : ctx.open()}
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

export interface CenteredModalContentInternalProps extends Omit<BaseDialogProps, "open"> {
  ctx: ModalContextValue;
  defaultRole: "dialog" | "alertdialog";
  defaultCloseOnBackdropPress: boolean;
  defaultCloseOnSwipe?: boolean;
  maxViewportWidthThreshold: number;
  baseClass: string;
}

/** Shared centered `BaseDialog` shell used by `DialogContent` and `AlertDialogContent`. */
export function CenteredModalContent(props: CenteredModalContentInternalProps) {
  const [own, rest] = split(props, [
    "ctx",
    "defaultRole",
    "defaultCloseOnBackdropPress",
    "defaultCloseOnSwipe",
    "maxViewportWidthThreshold",
    "baseClass",
    "role",
    "animation",
    "closeOnEscape",
    "closeOnBackdropPress",
    "closeOnSwipe",
    "autoFocus",
    "backdropClass",
    "accessibilityLabel",
    "accessibilityDescription",
    "onOpenChange",
    "class",
    "style",
    "children",
  ]);
  const ctx = own.ctx;
  const scale = useCenteredModalScale(ctx.open, () => own.animation === undefined);
  const needsWidthLimit = () => windowSize().width < own.maxViewportWidthThreshold;

  return (
    <BaseDialog
      {...rest}
      open={ctx.open()}
      role={own.role ?? own.defaultRole}
      animation={own.animation ?? "fade"}
      closeOnEscape={own.closeOnEscape ?? true}
      closeOnBackdropPress={own.closeOnBackdropPress ?? own.defaultCloseOnBackdropPress}
      closeOnSwipe={own.closeOnSwipe ?? own.defaultCloseOnSwipe}
      autoFocus={own.autoFocus ?? true}
      backdropClass={cn("bg-black/80", own.backdropClass)}
      accessibilityLabel={own.accessibilityLabel ?? ctx.titleText()}
      accessibilityDescription={own.accessibilityDescription ?? ctx.descriptionText()}
      onOpenChange={(event) => {
        ctx.setOpen(event.open);
        own.onOpenChange?.(event);
      }}
      class={cn(own.baseClass, own.class)}
      style={mergeStyleProps(
        {
          ...(needsWidthLimit() ? { maxWidth: Math.max(0, windowSize().width - 32) } : {}),
          ...(own.animation === undefined ? { transform: [{ scale }] } : {}),
        },
        own.style,
      )}
    >
      {own.children}
    </BaseDialog>
  );
}

export function CenteredModalTitle(props: TextProps & { ctx: ModalContextValue; baseClass: string }) {
  const [own, rest] = split(props, ["ctx", "baseClass", "class", "children"]);
  const ctx = own.ctx;
  useModalTextRegistration(() => own.children, ctx.titleText, ctx.setTitleText);
  return (
    <Text {...rest} class={cn(own.baseClass, own.class)}>
      {own.children}
    </Text>
  );
}

export function CenteredModalDescription(props: TextProps & { ctx: ModalContextValue; baseClass: string }) {
  const [own, rest] = split(props, ["ctx", "baseClass", "class", "children"]);
  const ctx = own.ctx;
  useModalTextRegistration(() => own.children, ctx.descriptionText, ctx.setDescriptionText);
  return (
    <Text {...rest} class={cn(own.baseClass, own.class)}>
      {own.children}
    </Text>
  );
}

export function CenteredModalFooter(props: ViewProps & { compactRow?: boolean }) {
  const [own, rest] = split(props, ["compactRow", "class", "children"]);
  return (
    <View
      {...rest}
      class={cn(
        "flex gap-2",
        own.compactRow
          ? "flex-row items-stretch"
          : windowSize().width < 640
            ? "flex-col-reverse items-stretch"
            : "flex-row flex-wrap items-center justify-end",
        own.class,
      )}
    >
      {own.children}
    </View>
  );
}

/** Synchronize plain-text children (e.g. a modal title or description) with an enclosing modal context. */
export function useModalTextRegistration(
  getChildren: () => JSX.Element,
  getCurrent: () => string | undefined,
  setCurrent: (next: string | undefined) => void,
): void {
  effect(() => {
    const text = extractPlainText(getChildren());
    setCurrent(text);
    return () => {
      if (getCurrent() === text) {
        setCurrent(undefined);
      }
    };
  });
}

/** Shared Neobrutalist top-right modal close button Tailwind classes. */
export const MODAL_CLOSE_BUTTON_CLASSES =
  "absolute top-4 end-4 flex size-8 items-center justify-center rounded-(--radius) border-2 border-border bg-secondary text-foreground shadow-[2px_2px_0_0_var(--border)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none active:translate-x-[2px] active:translate-y-[2px] active:shadow-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50";

export interface ModalCloseButtonProps {
  testID?: string;
  accessibilityLabel?: string;
  icon?: JSX.Element;
  class?: string;
  style?: StyleProp<ViewStyle>;
  plain?: boolean;
  onPress: () => void;
}

/** Shared top-right `X` close button used by `DialogContent` and `SheetContent`. */
export function ModalCloseButton(props: ModalCloseButtonProps) {
  return (
    <BaseButton
      testID={props.testID}
      accessibilityLabel={props.accessibilityLabel ?? "Close"}
      style={mergeStyleProps(PRESS_TRANSITION_STYLE, props.style)}
      class={cn(
        props.plain
          ? "absolute top-4 end-4 flex size-4 items-center justify-center rounded-(--radius) text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          : MODAL_CLOSE_BUTTON_CLASSES,
        props.class,
      )}
      onPress={props.onPress}
    >
      {props.icon !== undefined ? props.icon : <Icon icon={X} size={16} />}
    </BaseButton>
  );
}

export type PanelSide = "top" | "bottom" | "left" | "right";

export interface PanelContentContextValue {
  showCloseButton: () => boolean;
  hasDetents: () => boolean;
}

/** Shared internal open-state context for edge-docked `Sheet` and `Drawer` (ADR-0003). */
export const SheetModalContext = context<ModalContextValue>(
  DEFAULT_MODAL_CONTEXT_VALUE,
);

/** Shared panel layout context inside `SheetContent` / `DrawerContent`. */
export const PanelContentContext = context<PanelContentContextValue>({
  showCloseButton: () => false,
  hasDetents: () => false,
});

const PANEL_CONTENT_BASE_CLASSES =
  "relative flex flex-col bg-background text-foreground border-border";

const PANEL_SIDE_CLASSES: Record<PanelSide, string> = {
  right: "border-l-2",
  left: "border-r-2",
  top: "border-b-2",
  bottom: "border-t-2",
};

const DRAWER_CORNERS: Record<PanelSide, string> = {
  right: "rounded-l-(--radius)",
  left: "rounded-r-(--radius)",
  top: "rounded-b-(--radius)",
  bottom: "rounded-t-(--radius)",
};

// Keep the top-right close button above panel content while matching top-to-bottom Tab order.
const PANEL_CLOSE_BUTTON_Z_STYLE: ViewStyle = {
  zIndex: 10,
};

/** Compute Neobrutalism edge-docked panel Tailwind classes for `SheetContent` / `DrawerContent`. */
export function panelContentVariants(options: {
  variant: "sheet" | "drawer";
  side?: PanelSide;
  narrow?: boolean;
  class?: string;
}): string {
  const drawer = options.variant === "drawer";
  const side = options.side ?? (drawer ? "bottom" : "right");
  const width = side === "top" || side === "bottom"
    ? "w-full"
    : cn("max-w-full", options.narrow ? "w-3/4" : "w-96");
  return cn(
    PANEL_CONTENT_BASE_CLASSES,
    width,
    drawer ? cn("gap-0", PANEL_SIDE_CLASSES[side], DRAWER_CORNERS[side]) : "gap-4 border-2",
    options.class,
  );
}

export interface ModalContentControllerOptions {
  ctx: ModalContextValue;
  open: () => boolean | null | undefined;
  defaultOpen?: boolean;
  accessibilityLabel: () => string | null | undefined;
  onOpenChange?: (event: { open: boolean; reason: OpenChangeReason }) => void;
}

export interface ModalContentController {
  resolvedOpen: () => boolean;
  resolvedAccessibilityLabel: () => string | null | undefined;
  requestClose: () => void;
  handleOpenChange: (event: { open: boolean; reason: OpenChangeReason }) => void;
  contentContext: ModalContextValue;
}

/**
 * Shared controlled/uncontrolled + standalone `defaultOpen` state controller
 * used by edge-docked `SheetContent` and `DrawerContent`.
 */
export function createModalContentController(
  options: ModalContentControllerOptions,
): ModalContentController {
  const localOpen = signal<boolean>(options.defaultOpen ?? false);
  const localTitle = signal<string | undefined>(undefined);

  const isControlledOnContent = () => {
    const val = options.open();
    return val !== undefined && val !== null;
  };

  const resolvedOpen = (): boolean => {
    if (isControlledOnContent()) {
      return Boolean(options.open());
    }
    if (options.ctx.managed) {
      return options.ctx.open();
    }
    return localOpen();
  };

  const resolvedAccessibilityLabel = () => {
    const explicit = options.accessibilityLabel();
    if (explicit !== undefined) {
      return explicit;
    }
    return options.ctx.managed ? options.ctx.titleText() : localTitle();
  };

  const requestClose = () => {
    if (isControlledOnContent()) {
      options.onOpenChange?.({ open: false, reason: "cancel" });
      return;
    }
    if (options.ctx.managed) {
      options.ctx.setOpen(false);
      return;
    }
    if (localOpen()) {
      localOpen.set(false);
      options.onOpenChange?.({ open: false, reason: "cancel" });
    }
  };

  const handleOpenChange = (event: { open: boolean; reason: OpenChangeReason }) => {
    if (isControlledOnContent()) {
      options.onOpenChange?.(event);
      return;
    }
    if (options.ctx.managed) {
      options.ctx.setOpen(event.open);
    } else {
      localOpen.set(event.open);
    }
    options.onOpenChange?.(event);
  };

  const contentContext: ModalContextValue = {
    managed: true,
    open: resolvedOpen,
    setOpen: (next) => {
      if (!next) {
        requestClose();
        return;
      }
      if (isControlledOnContent()) {
        options.onOpenChange?.({ open: true, reason: "triggerPress" });
        return;
      }
      if (options.ctx.managed) {
        options.ctx.setOpen(true);
        return;
      }
      if (!localOpen()) {
        localOpen.set(true);
        options.onOpenChange?.({ open: true, reason: "triggerPress" });
      }
    },
    titleText: () => (options.ctx.managed ? options.ctx.titleText() : localTitle()),
    setTitleText: (next) => {
      if (options.ctx.managed) {
        options.ctx.setTitleText(next);
      } else {
        localTitle.set(next);
      }
    },
    descriptionText: options.ctx.descriptionText,
    setDescriptionText: options.ctx.setDescriptionText,
  };

  return {
    resolvedOpen,
    resolvedAccessibilityLabel,
    requestClose,
    handleOpenChange,
    contentContext,
  };
}

export interface PanelRootProps extends ViewProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** Shared root container providing `SheetModalContext` for `Sheet` and `Drawer`. */
export function PanelRoot(props: PanelRootProps) {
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
    <SheetModalContext.Provider value={state}>
      <View {...rest} class={cn(own.class)}>
        {own.children}
      </View>
    </SheetModalContext.Provider>
  );
}

/** Shared trigger button opening `SheetModalContext`. */
export function PanelTrigger(props: ButtonProps) {
  const [own, rest] = split(props, [
    "variant",
    "hasPopup",
    "expanded",
    "disabled",
    "onPress",
  ]);
  const ctx = SheetModalContext();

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

/** Shared close button closing `SheetModalContext`. */
export function PanelClose(props: ButtonProps) {
  const [own, rest] = split(props, ["variant", "disabled", "onPress"]);
  const ctx = SheetModalContext();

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

export interface PanelContentProps extends Omit<BaseSheetProps, "side"> {
  variant: "sheet" | "drawer";
  defaultShowCloseButton: boolean;
  side?: PanelSide;
  showCloseButton?: boolean;
  closeIcon?: JSX.Element;
  closeButtonAccessibilityLabel?: string;
  closeButtonTestID?: string;
  closeButtonClass?: string;
}

export { detentHeight, sameDetent, computeHiddenHeight } from "./pure-helpers";
import { computeHiddenHeight } from "./pure-helpers";

/** Shared edge-docked panel over `nsh/base` `Sheet` used by `SheetContent` and `DrawerContent`. */
export function PanelContent(props: PanelContentProps) {
  const [own, rest] = split(props, [
    "variant",
    "defaultShowCloseButton",
    "side",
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
    "onDetentChange",
    "accessibilityLabel",
    "popupClass",
    "popupStyle",
    "backdropClass",
    "class",
    "style",
    "children",
  ]);
  const ctx = SheetModalContext();
  const side = (): PanelSide => own.side ?? (own.variant === "drawer" ? "bottom" : "right");
  const showCloseButton = () => own.showCloseButton ?? own.defaultShowCloseButton;
  const hasDetents = () => Boolean(own.detents && own.detents.length > 0);
  const restingDetent = signal(props.defaultDetent);
  const panelHeight = signal<number | undefined>(undefined);
  const hiddenHeight = () =>
    computeHiddenHeight({
      detents: own.detents,
      selected: props.detent ?? restingDetent(),
      screen: windowSize().height,
      inset: safeArea().top,
      measured: panelHeight(),
      keyboardHeight: keyboardFrame().height,
    });

  const controller = createModalContentController({
    ctx,
    open: () => own.open,
    defaultOpen: own.defaultOpen,
    accessibilityLabel: () => own.accessibilityLabel,
    onOpenChange: (event) => own.onOpenChange?.(event),
  });

  return (
    <SheetModalContext.Provider value={controller.contentContext}>
      <PanelContentContext.Provider value={{ showCloseButton, hasDetents }}>
        <BaseSheet
          {...rest}
          open={controller.resolvedOpen()}
          defaultOpen={undefined}
          side={side()}
          detents={own.detents}
          autoFocus={own.autoFocus ?? true}
          accessibilityLabel={controller.resolvedAccessibilityLabel()}
          backdropClass={
            own.backdropClass === null ? null : cn("bg-black/80", own.backdropClass)
          }
          popupClass={panelContentVariants({
            variant: own.variant,
            side: side(),
            narrow: windowSize().width < 512,
            class: cn(own.class, own.popupClass),
          })}
          popupStyle={mergeStyleProps(own.style, own.popupStyle)}
          onOpenChange={controller.handleOpenChange}
          onDetentChange={(event) => {
            restingDetent.set(event.detent);
            own.onDetentChange?.(event);
          }}
        >
          <If when={showCloseButton()}>
            <ModalCloseButton
              testID={own.closeButtonTestID}
              accessibilityLabel={own.closeButtonAccessibilityLabel}
              icon={own.closeIcon}
              style={PANEL_CLOSE_BUTTON_Z_STYLE}
              class={own.closeButtonClass}
              onPress={controller.requestClose}
            />
          </If>
          {() => side() === "bottom" && hasDetents() ? (
            <>
              <View
                accessibilityElementsHidden
                class="absolute top-0 bottom-0 w-px pointer-events-none"
                onLayout={({ bounds }) => panelHeight.set(bounds.size.height)}
              />
              <Scroll class="min-h-0 flex-1" contentClass="gap-4" style={{ marginBottom: hiddenHeight() }}>
                {own.children}
              </Scroll>
            </>
          ) : own.children}
        </BaseSheet>
      </PanelContentContext.Provider>
    </SheetModalContext.Provider>
  );
}

/** Shared header section inside `SheetContent` / `DrawerContent`. */
export function PanelHeader(props: ViewProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const contentCtx = PanelContentContext();

  return (
    <View
      {...rest}
      class={cn("flex flex-col gap-1.5", contentCtx.showCloseButton() && "pe-10", own.class)}
    >
      {own.children}
    </View>
  );
}

/** Shared footer action bar inside `SheetContent` / `DrawerContent`. */
export function PanelFooter(props: ViewProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const contentCtx = PanelContentContext();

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

/** Shared title heading inside `SheetHeader` / `DrawerHeader`. */
export function PanelTitle(props: TextProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const ctx = SheetModalContext();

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

/** Shared description copy inside `SheetHeader` / `DrawerHeader`. */
export function PanelDescription(props: TextProps) {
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
