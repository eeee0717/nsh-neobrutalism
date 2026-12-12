import {
  context,
  split,
  View,
  type JSX,
  type TextProps,
  type ViewProps,
} from "nsh";
import { type DialogProps as BaseDialogProps } from "nsh/base";
import { cn } from "../cn";
import {
  CenteredModalContent,
  CenteredModalDescription,
  CenteredModalFooter,
  CenteredModalTitle,
  CenteredModalTrigger,
  createModalState,
  DEFAULT_MODAL_CONTEXT_VALUE,
  ModalCloseButton,
  type ModalContextValue,
} from "../internal/modal";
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
  const ctx = DialogContext();
  return <CenteredModalTrigger {...props} ctx={ctx} />;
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
    "class",
    "children",
  ]);
  const ctx = DialogContext();
  const showClose = () => own.showCloseButton !== false;

  return (
    <CenteredModalContent
      {...rest}
      ctx={ctx}
      defaultRole="dialog"
      defaultCloseOnBackdropPress
      maxViewportWidthThreshold={544}
      baseClass={dialogContentVariants({ class: own.class })}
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
    </CenteredModalContent>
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
  return <CenteredModalFooter {...props} />;
}

/** Bold heading text inside `DialogHeader`, automatically linking to `accessibilityLabel`. */
export function DialogTitle(props: DialogTitleProps) {
  const ctx = DialogContext();
  return (
    <CenteredModalTitle
      {...props}
      ctx={ctx}
      baseClass="text-lg font-bold leading-none tracking-tight text-foreground"
    />
  );
}

/** Supporting description text inside `DialogHeader`, automatically linking to `accessibilityDescription`. */
export function DialogDescription(props: DialogDescriptionProps) {
  const ctx = DialogContext();
  return (
    <CenteredModalDescription
      {...props}
      ctx={ctx}
      baseClass="text-sm font-medium text-foreground"
    />
  );
}
