import {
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
  Dialog as BaseDialog,
  type DialogProps as BaseDialogProps,
} from "nsh/base";
import { Icon } from "nsh-icon";
import { X } from "nsh-icon-lucide";
import { cn } from "../cn";
import { extractPlainText } from "../internal/text";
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

interface DialogContextValue {
  open: () => boolean;
  setOpen: (next: boolean) => void;
  titleText: () => string | undefined;
  setTitleText: (next: string | undefined) => void;
  descriptionText: () => string | undefined;
  setDescriptionText: (next: string | undefined) => void;
}

const DialogContext = context<DialogContextValue>({
  open: () => false,
  setOpen: () => {},
  titleText: () => undefined,
  setTitleText: () => {},
  descriptionText: () => undefined,
  setDescriptionText: () => {},
});

const DialogShowCloseContext = context<() => boolean>(() => true);

const DIALOG_CONTENT_BASE_CLASSES =
  "relative m-auto flex flex-col gap-4 w-full max-w-lg border-2 border-border rounded-(--radius) bg-background text-foreground shadow-[4px_4px_0_0_var(--border)] p-6";

const CLOSE_BUTTON_CLASSES =
  "absolute top-4 end-4 flex size-8 items-center justify-center rounded-(--radius) border-2 border-border bg-secondary text-foreground shadow-[2px_2px_0_0_var(--border)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none active:translate-x-[2px] active:translate-y-[2px] active:shadow-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50";

const CLOSE_BUTTON_TRANSITION_STYLE: ViewStyle = {
  transitionProperty: "transform, box-shadow",
  transitionDuration: 150,
};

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
  const internalOpen = signal<boolean>(own.defaultOpen ?? false);
  const titleText = signal<string | undefined>(undefined);
  const descriptionText = signal<string | undefined>(undefined);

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
    <DialogContext.Provider
      value={{
        open: isOpen,
        setOpen,
        titleText,
        setTitleText: (next) => titleText.set(next),
        descriptionText,
        setDescriptionText: (next) => descriptionText.set(next),
      }}
    >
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
    "children",
  ]);
  const ctx = DialogContext();
  const showClose = () => own.showCloseButton !== false;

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
    >
      <DialogShowCloseContext.Provider value={showClose}>
        {own.children}
        {showClose() ? (
          <BaseButton
            testID={own.closeButtonTestID}
            accessibilityLabel={own.closeButtonAccessibilityLabel ?? "Close"}
            style={CLOSE_BUTTON_TRANSITION_STYLE}
            class={cn(CLOSE_BUTTON_CLASSES, own.closeButtonClass)}
            onPress={() => ctx.setOpen(false)}
          >
            {own.closeIcon !== undefined ? own.closeIcon : <Icon icon={X} size={16} />}
          </BaseButton>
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
      class={cn("flex flex-col gap-1.5", showClose() && "pe-10", own.class)}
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
      class={cn("flex flex-row flex-wrap items-center justify-end gap-3 pt-2", own.class)}
    >
      {own.children}
    </View>
  );
}

/** Bold heading text inside `DialogHeader`, automatically linking to `accessibilityLabel`. */
export function DialogTitle(props: DialogTitleProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const ctx = DialogContext();

  effect(() => {
    const text = extractPlainText(own.children);
    ctx.setTitleText(text);
    return () => {
      if (ctx.titleText() === text) {
        ctx.setTitleText(undefined);
      }
    };
  });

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

  effect(() => {
    const text = extractPlainText(own.children);
    ctx.setDescriptionText(text);
    return () => {
      if (ctx.descriptionText() === text) {
        ctx.setDescriptionText(undefined);
      }
    };
  });

  return (
    <Text
      {...rest}
      class={cn("text-sm font-medium text-foreground", own.class)}
    >
      {own.children}
    </Text>
  );
}
