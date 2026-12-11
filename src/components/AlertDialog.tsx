import {
  context,
  split,
  Text,
  View,
  windowSize,
  type JSX,
  type TextProps,
  type ViewProps,
} from "nsh";
import { Dialog as BaseDialog, type DialogProps as BaseDialogProps } from "nsh/base";
import { cn } from "../cn";
import {
  createModalState,
  DEFAULT_MODAL_CONTEXT_VALUE,
  useCenteredModalScale,
  useModalTextRegistration,
  type ModalContextValue,
} from "../internal/modal";
import { mergeStyleProps } from "../internal/style";
import { Button, type ButtonProps } from "./Button";

export type AlertDialogSize = "default" | "sm";

export interface AlertDialogProps {
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state for uncontrolled mode. */
  defaultOpen?: boolean;
  /** Called whenever the alert dialog opens or closes. */
  onOpenChange?: (open: boolean) => void;
  children?: JSX.Element;
}

export interface AlertDialogTriggerProps extends ButtonProps {}

export interface AlertDialogContentProps extends Omit<BaseDialogProps, "open"> {
  /** Width preset (`"default"` = `max-w-lg`, `"sm"` = `max-w-sm`). Defaults to `"default"`. */
  size?: AlertDialogSize;
}

export interface AlertDialogHeaderProps extends ViewProps {}
export interface AlertDialogFooterProps extends ViewProps {}
export interface AlertDialogMediaProps extends ViewProps {}
export interface AlertDialogTitleProps extends TextProps {}
export interface AlertDialogDescriptionProps extends TextProps {}

export interface AlertDialogActionProps extends ButtonProps {
  /** Whether pressing the action button closes the alert dialog. Defaults to `true`. */
  closeOnPress?: boolean;
}

export interface AlertDialogCancelProps extends ButtonProps {}

const AlertDialogContext = context<ModalContextValue>(DEFAULT_MODAL_CONTEXT_VALUE);

const AlertDialogSizeContext = context<() => AlertDialogSize>(() => "default");

const ALERT_DIALOG_BASE_CLASSES =
  "relative m-auto flex flex-col gap-4 border-2 border-border rounded-(--radius) bg-background text-foreground shadow-[4px_4px_0_0_var(--border)] p-6";

const ALERT_DIALOG_SIZE_CLASSES: Record<AlertDialogSize, string> = {
  default: "w-full max-w-lg",
  sm: "w-full max-w-sm",
};

/** Compute Neobrutalism `AlertDialogContent` Tailwind classes for a given size. */
export function alertDialogContentVariants(options?: {
  size?: AlertDialogSize;
  class?: string;
}): string {
  const size = options?.size ?? "default";
  return cn(ALERT_DIALOG_BASE_CLASSES, ALERT_DIALOG_SIZE_CLASSES[size], options?.class);
}

/**
 * Root confirmation alert dialog over `nsh/base` `Dialog` (never calling imperative
 * OS `AlertDialog.show()`), managing controlled (`open`) and uncontrolled (`defaultOpen`) state.
 */
export function AlertDialog(props: AlertDialogProps) {
  const [own] = split(props, ["open", "defaultOpen", "onOpenChange", "children"]);
  const state = createModalState({
    open: () => own.open,
    defaultOpen: own.defaultOpen,
    onOpenChange: (next) => own.onOpenChange?.(next),
  });

  return (
    <AlertDialogContext.Provider value={state}>
      {own.children}
    </AlertDialogContext.Provider>
  );
}

/** Trigger button that opens its parent `AlertDialog`. */
export function AlertDialogTrigger(props: AlertDialogTriggerProps) {
  const [own, rest] = split(props, ["disabled", "hasPopup", "expanded", "onPress"]);
  const ctx = AlertDialogContext();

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

/**
 * Centered Neobrutalist confirmation modal over `nsh/base` `Dialog` exposing `role="alertdialog"`.
 * Escape dismisses by default. Backdrop press and swipe require explicit opt-in.
 */
export function AlertDialogContent(props: AlertDialogContentProps) {
  const [own, rest] = split(props, [
    "size",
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
  const ctx = AlertDialogContext();
  const size = (): AlertDialogSize => own.size ?? "default";
  const needsWidthLimit = () => windowSize().width < (size() === "sm" ? 416 : 544);
  const scale = useCenteredModalScale(ctx.open, () => own.animation === undefined);

  return (
    <BaseDialog
      {...rest}
      open={ctx.open()}
      role={own.role ?? "alertdialog"}
      animation={own.animation ?? "fade"}
      closeOnEscape={own.closeOnEscape ?? true}
      closeOnBackdropPress={own.closeOnBackdropPress ?? false}
      closeOnSwipe={own.closeOnSwipe ?? false}
      autoFocus={own.autoFocus ?? true}
      backdropClass={cn("bg-black/80", own.backdropClass)}
      accessibilityLabel={own.accessibilityLabel ?? ctx.titleText()}
      accessibilityDescription={own.accessibilityDescription ?? ctx.descriptionText()}
      onOpenChange={(event) => {
        ctx.setOpen(event.open);
        own.onOpenChange?.(event);
      }}
      class={alertDialogContentVariants({ size: size(), class: own.class })}
      style={mergeStyleProps(
        {
          ...(needsWidthLimit() ? { maxWidth: Math.max(0, windowSize().width - 32) } : {}),
          ...(own.animation === undefined ? { transform: [{ scale }] } : {}),
        },
        own.style,
      )}
    >
      <AlertDialogSizeContext.Provider value={size}>
        {own.children}
      </AlertDialogSizeContext.Provider>
    </BaseDialog>
  );
}

/** Header stack inside `AlertDialogContent` for optional media, title, and description. */
export function AlertDialogHeader(props: AlertDialogHeaderProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const size = AlertDialogSizeContext();

  return (
    <View
      {...rest}
      class={cn("flex flex-col gap-2", size() === "sm" && "items-center", own.class)}
    >
      {own.children}
    </View>
  );
}

/** Framed primary-accent icon badge inside `AlertDialogHeader`. */
export function AlertDialogMedia(props: AlertDialogMediaProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <View
      {...rest}
      class={cn(
        "flex shrink-0 size-10 rounded-(--radius) border-2 border-border bg-secondary text-foreground items-center justify-center mb-1",
        own.class,
      )}
    >
      {own.children}
    </View>
  );
}

/** Bold heading text inside `AlertDialogHeader`, automatically linking to `accessibilityLabel`. */
export function AlertDialogTitle(props: AlertDialogTitleProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const ctx = AlertDialogContext();
  const size = AlertDialogSizeContext();

  useModalTextRegistration(() => own.children, ctx.titleText, ctx.setTitleText);

  return (
    <Text
      {...rest}
      class={cn(
        "text-lg font-bold leading-none tracking-tight text-foreground",
        size() === "sm" && "text-center",
        own.class,
      )}
    >
      {own.children}
    </Text>
  );
}

/** Supporting description text inside `AlertDialogHeader`, automatically linking to `accessibilityDescription`. */
export function AlertDialogDescription(props: AlertDialogDescriptionProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const ctx = AlertDialogContext();
  const size = AlertDialogSizeContext();

  useModalTextRegistration(
    () => own.children,
    ctx.descriptionText,
    ctx.setDescriptionText,
  );

  return (
    <Text
      {...rest}
      class={cn(
        "text-sm font-medium text-foreground",
        size() === "sm" && "text-center",
        own.class,
      )}
    >
      {own.children}
    </Text>
  );
}

/** Footer action row inside `AlertDialogContent`. */
export function AlertDialogFooter(props: AlertDialogFooterProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const size = AlertDialogSizeContext();

  return (
    <View
      {...rest}
      class={cn(
        "flex gap-2",
        size() === "sm" ? "flex-row items-stretch"
          : windowSize().width < 640 ? "flex-col-reverse items-stretch"
          : "flex-row flex-wrap items-center justify-end",
        own.class,
      )}
    >
      {own.children}
    </View>
  );
}

/** Primary confirmation button over Neobrutalism `Button` (`variant="default"`, closes on press by default). */
export function AlertDialogAction(props: AlertDialogActionProps) {
  const [own, rest] = split(props, ["variant", "closeOnPress", "disabled", "onPress", "class"]);
  const ctx = AlertDialogContext();
  const size = AlertDialogSizeContext();

  return (
    <Button
      {...rest}
      variant={own.variant ?? "default"}
      class={cn(size() === "sm" && "flex-1 min-w-0", own.class)}
      disabled={own.disabled}
      onPress={() => {
        if (own.disabled) {
          return;
        }
        own.onPress?.();
        if (own.closeOnPress !== false) {
          ctx.setOpen(false);
        }
      }}
    />
  );
}

/** Secondary cancel button over Neobrutalism `Button` (`variant="neutral"`, closes dialog on press). */
export function AlertDialogCancel(props: AlertDialogCancelProps) {
  const [own, rest] = split(props, ["variant", "disabled", "onPress", "class"]);
  const ctx = AlertDialogContext();
  const size = AlertDialogSizeContext();

  return (
    <Button
      {...rest}
      variant={own.variant ?? "neutral"}
      class={cn(size() === "sm" && "flex-1 min-w-0", own.class)}
      disabled={own.disabled}
      onPress={() => {
        if (own.disabled) {
          return;
        }
        own.onPress?.();
        ctx.setOpen(false);
      }}
    />
  );
}
