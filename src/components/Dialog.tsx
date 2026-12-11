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
import {
  Dialog as BaseDialog,
  type DialogProps as BaseDialogProps,
} from "nsh/base";
import { cn } from "../cn";
import {
  createModalState,
  DEFAULT_MODAL_CONTEXT_VALUE,
  ModalCloseButton,
  useCenteredModalScale,
  useModalTextRegistration,
  type ModalContextValue,
} from "../internal/modal";
import { mergeStyleProps } from "../internal/style";
import { Button, type ButtonProps } from "./Button";

export interface DialogProps {
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state for uncontrolled mode. */
  defaultOpen?: boolean;
  /** Called whenever the dialog opens or closes. */
  onOpenChange?: (open: boolean) => void;
  children?: JSX.Element;
}

export interface DialogTriggerProps extends ButtonProps {}

export interface DialogCloseProps extends ButtonProps {}

export interface DialogContentProps extends Omit<BaseDialogProps, "open"> {
  /** Whether to render the default top-right `X` close button. Defaults to `true`. */
  showCloseButton?: boolean;
  /** Optional Chrome Icon override for the close button (defaults to Lucide `X`). */
  closeIcon?: JSX.Element;
  /** Accessible label for the top-right close button. Defaults to `"Close"`. */
  closeButtonAccessibilityLabel?: string;
  /** Optional testID for the top-right close button. */
  closeButtonTestID?: string;
  /** Optional extra classes for the top-right close button. */
  closeButtonClass?: string;
}

export interface DialogHeaderProps extends ViewProps {}
export interface DialogFooterProps extends ViewProps {}
export interface DialogTitleProps extends TextProps {}
export interface DialogDescriptionProps extends TextProps {}

const DialogContext = context<ModalContextValue>(DEFAULT_MODAL_CONTEXT_VALUE);

const DialogShowCloseContext = context<() => boolean>(() => true);

const DIALOG_CONTENT_BASE_CLASSES =
  "relative m-auto flex flex-col gap-4 w-full max-w-lg border-2 border-border rounded-(--radius) bg-background text-foreground shadow-[4px_4px_0_0_var(--border)] p-6";

/** Compute Neobrutalism `DialogContent` Tailwind classes. */
export function dialogContentVariants(options?: { class?: string }): string {
  return cn(DIALOG_CONTENT_BASE_CLASSES, options?.class);
}

/**
 * Root modal dialog container managing controlled (`open`) and uncontrolled
 * (`defaultOpen`) state across `DialogTrigger`, `DialogContent`, and `DialogClose`.
 */
export function Dialog(props: DialogProps) {
  const [own] = split(props, ["open", "defaultOpen", "onOpenChange", "children"]);
  const state = createModalState({
    open: () => own.open,
    defaultOpen: own.defaultOpen,
    onOpenChange: (next) => own.onOpenChange?.(next),
  });

  return (
    <DialogContext.Provider value={state}>
      {own.children}
    </DialogContext.Provider>
  );
}

/** Trigger button that opens its parent `Dialog`. */
export function DialogTrigger(props: DialogTriggerProps) {
  const [own, rest] = split(props, ["disabled", "hasPopup", "expanded", "onPress"]);
  const ctx = DialogContext();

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

/** Button that closes its parent `Dialog` on press. */
export function DialogClose(props: DialogCloseProps) {
  const [own, rest] = split(props, ["variant", "disabled", "onPress"]);
  const ctx = DialogContext();

  return (
    <Button
      {...rest}
      variant={own.variant ?? "neutral"}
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

/**
 * Centered Neobrutalist modal surface over `nsh/base` `Dialog` with a `bg-black/80`
 * backdrop, `2px` border, `5px` radius, `4px` hard offset shadow, and optional `X` close button.
 */
export function DialogContent(props: DialogContentProps) {
  const [own, rest] = split(props, [
    "showCloseButton",
    "closeIcon",
    "closeButtonAccessibilityLabel",
    "closeButtonTestID",
    "closeButtonClass",
    "role",
    "animation",
    "closeOnEscape",
    "closeOnBackdropPress",
    "autoFocus",
    "backdropClass",
    "accessibilityLabel",
    "accessibilityDescription",
    "onOpenChange",
    "class",
    "style",
    "children",
  ]);
  const ctx = DialogContext();
  const showClose = () => own.showCloseButton !== false;
  const scale = useCenteredModalScale(ctx.open, () => own.animation === undefined);

  return (
    <BaseDialog
      {...rest}
      open={ctx.open()}
      role={own.role ?? "dialog"}
      animation={own.animation ?? "fade"}
      closeOnEscape={own.closeOnEscape ?? true}
      closeOnBackdropPress={own.closeOnBackdropPress ?? true}
      autoFocus={own.autoFocus ?? true}
      backdropClass={cn("bg-black/80", own.backdropClass)}
      accessibilityLabel={own.accessibilityLabel ?? ctx.titleText()}
      accessibilityDescription={own.accessibilityDescription ?? ctx.descriptionText()}
      onOpenChange={(event) => {
        ctx.setOpen(event.open);
        own.onOpenChange?.(event);
      }}
      class={dialogContentVariants({ class: own.class })}
      style={mergeStyleProps(
        {
          ...(windowSize().width < 544 ? { maxWidth: Math.max(0, windowSize().width - 32) } : {}),
          ...(own.animation === undefined ? { transform: [{ scale }] } : {}),
        },
        own.style,
      )}
    >
      <DialogShowCloseContext.Provider value={showClose}>
        {own.children}
        {showClose() ? (
          <ModalCloseButton
            plain
            testID={own.closeButtonTestID}
            accessibilityLabel={own.closeButtonAccessibilityLabel}
            icon={own.closeIcon}
            class={own.closeButtonClass}
            onPress={() => ctx.setOpen(false)}
          />
        ) : null}
      </DialogShowCloseContext.Provider>
    </BaseDialog>
  );
}

/** Header stack inside `DialogContent` for `DialogTitle` and `DialogDescription`. */
export function DialogHeader(props: DialogHeaderProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const showClose = DialogShowCloseContext();

  return (
    <View
      {...rest}
      class={cn("flex flex-col gap-2", showClose() && "pe-4", own.class)}
    >
      {own.children}
    </View>
  );
}

/** Footer action row inside `DialogContent`. */
export function DialogFooter(props: DialogFooterProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <View
      {...rest}
      class={cn(
        "flex gap-2",
        windowSize().width < 640 ? "flex-col-reverse items-stretch" : "flex-row flex-wrap items-center justify-end",
        own.class,
      )}
    >
      {own.children}
    </View>
  );
}

/** Bold heading text inside `DialogHeader`, automatically linking to `accessibilityLabel`. */
export function DialogTitle(props: DialogTitleProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const ctx = DialogContext();

  useModalTextRegistration(() => own.children, ctx.titleText, ctx.setTitleText);

  return (
    <Text
      {...rest}
      class={cn("text-lg font-bold leading-none tracking-tight text-foreground", own.class)}
    >
      {own.children}
    </Text>
  );
}

/** Supporting description text inside `DialogHeader`, automatically linking to `accessibilityDescription`. */
export function DialogDescription(props: DialogDescriptionProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const ctx = DialogContext();

  useModalTextRegistration(
    () => own.children,
    ctx.descriptionText,
    ctx.setDescriptionText,
  );

  return (
    <Text
      {...rest}
      class={cn("text-sm font-medium text-foreground", own.class)}
    >
      {own.children}
    </Text>
  );
}
