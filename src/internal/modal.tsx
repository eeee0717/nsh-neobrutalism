import {
  effect,
  signal,
  type JSX,
  type StyleProp,
  type ViewStyle,
} from "nsh";
import { Button as BaseButton } from "nsh/base";
import { Icon } from "nsh-icon";
import { X } from "nsh-icon-lucide";
import { cn } from "../cn";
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
  onPress: () => void;
}

/** Shared top-right `X` close button used by `DialogContent` and `SheetContent`. */
export function ModalCloseButton(props: ModalCloseButtonProps) {
  return (
    <BaseButton
      testID={props.testID}
      accessibilityLabel={props.accessibilityLabel ?? "Close"}
      style={mergeStyleProps(PRESS_TRANSITION_STYLE, props.style)}
      class={cn(MODAL_CLOSE_BUTTON_CLASSES, props.class)}
      onPress={props.onPress}
    >
      {props.icon !== undefined ? props.icon : <Icon icon={X} size={16} />}
    </BaseButton>
  );
}
