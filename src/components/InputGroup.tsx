import {
  cleanup,
  context,
  effect,
  signal,
  split,
  View,
  type InputRef,
  type ViewProps,
} from "nsh";
import { cn } from "../cn";
import { wrapPrimitiveTextChildren } from "../internal/children";
import { Button, type ButtonProps } from "./Button";
import { Input, type InputProps } from "./Input";
import { Textarea, type TextareaProps } from "./Textarea";

export type InputGroupAddonAlign =
  | "inline-start"
  | "inline-end"
  | "block-start"
  | "block-end";

export type InputGroupButtonSize = "xs" | "sm" | "icon-xs" | "icon-sm";

export interface InputGroupProps extends ViewProps {
  /** Disables the input group container and propagates `disabled` to nested controls. */
  disabled?: boolean;
  /** Applies destructive border styling and propagates `invalid` state to nested inputs. */
  invalid?: boolean;
}

export interface InputGroupAddonProps extends ViewProps {
  /**
   * Placement of the addon relative to the input (`"inline-start"`, `"inline-end"`,
   * `"block-start"`, or `"block-end"`).
   * @default "inline-start"
   */
  align?: InputGroupAddonAlign;
}

export interface InputGroupButtonProps extends Omit<ButtonProps, "size"> {
  /**
   * Compact inline button size preset (`"xs"`, `"sm"`, `"icon-xs"`, or `"icon-sm"`).
   * @default "xs"
   */
  size?: InputGroupButtonSize;
}

export interface InputGroupTextProps extends ViewProps {}
export interface InputGroupInputProps extends InputProps {}
export interface InputGroupTextareaProps extends TextareaProps {}

interface InputGroupContextValue {
  disabled: () => boolean;
  invalid: () => boolean;
  hasBlockAddon: () => boolean;
  registerInput: (ref: InputRef | undefined) => void;
  focusInput: () => void;
  registerBlockAddon: () => () => void;
  registerChildInvalid: () => () => void;
}

const InputGroupContext = context<InputGroupContextValue>({
  disabled: () => false,
  invalid: () => false,
  hasBlockAddon: () => false,
  registerInput: () => {},
  focusInput: () => {},
  registerBlockAddon: () => () => {},
  registerChildInvalid: () => () => {},
});

const ADDON_BASE_CLASSES =
  "flex flex-row items-center gap-1.5 text-sm font-medium text-foreground shrink-0";

const ADDON_ALIGN_CLASSES: Record<InputGroupAddonAlign, string> = {
  "inline-start": "ps-3 py-1.5",
  "inline-end": "pe-3 py-1.5",
  "block-start": "w-full justify-start px-3 pt-2.5 pb-1.5",
  "block-end": "w-full justify-start px-3 pt-1.5 pb-2.5",
};

/** Compute Neobrutalism `InputGroupAddon` Tailwind classes for a given alignment. */
export function inputGroupAddonVariants(options?: {
  align?: InputGroupAddonAlign;
  class?: string;
}): string {
  const align = options?.align ?? "inline-start";
  return cn(ADDON_BASE_CLASSES, ADDON_ALIGN_CLASSES[align], options?.class);
}

const BUTTON_BASE_CLASSES =
  "shadow-none flex flex-row items-center justify-center rounded-(--radius) hover:translate-x-0 hover:translate-y-0 hover:shadow-none active:translate-x-0 active:translate-y-0 active:shadow-none hover:opacity-90 active:opacity-80";

const BUTTON_SIZE_CLASSES: Record<InputGroupButtonSize, string> = {
  xs: "h-7 gap-1 px-2 text-xs",
  sm: "h-8 gap-1.5 px-2.5 text-sm",
  "icon-xs": "size-7 p-0",
  "icon-sm": "size-8 p-0",
};

/** Compute Neobrutalism `InputGroupButton` Tailwind classes for a given compact size. */
export function inputGroupButtonVariants(options?: {
  size?: InputGroupButtonSize;
  class?: string;
}): string {
  const size = options?.size ?? "xs";
  return cn(BUTTON_BASE_CLASSES, BUTTON_SIZE_CLASSES[size], options?.class);
}

const GROUP_BASE_CLASSES =
  "flex w-full min-h-10 border-2 rounded-(--radius) bg-secondary text-foreground shadow-[4px_4px_0_0_var(--border)] focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 disabled:opacity-50";

/**
 * Unified Neobrutalist input group container with `2px` border, `4px` hard shadow,
 * `context()` propagation for `disabled`/`invalid`/block layout, and `InputRef` focus registration.
 */
export function InputGroup(props: InputGroupProps) {
  const [own, rest] = split(props, [
    "disabled",
    "invalid",
    "role",
    "class",
    "children",
  ]);

  let inputRef: InputRef | undefined;
  const blockAddonCount = signal(0);
  const childInvalidCount = signal(0);

  const isDisabled = () => Boolean(own.disabled);
  const isInvalid = () => Boolean(own.invalid) || childInvalidCount() > 0;
  const hasBlockAddon = () => blockAddonCount() > 0;

  const registerInput = (ref: InputRef | undefined) => {
    inputRef = ref;
  };

  const focusInput = () => {
    if (isDisabled()) {
      return;
    }
    inputRef?.focus();
  };

  const registerBlockAddon = () => {
    blockAddonCount.update((n) => n + 1);
    let active = true;
    return () => {
      if (!active) return;
      active = false;
      blockAddonCount.update((n) => Math.max(0, n - 1));
    };
  };

  const registerChildInvalid = () => {
    childInvalidCount.update((n) => n + 1);
    let active = true;
    return () => {
      if (!active) return;
      active = false;
      childInvalidCount.update((n) => Math.max(0, n - 1));
    };
  };

  return (
    <InputGroupContext.Provider
      value={{
        disabled: isDisabled,
        invalid: isInvalid,
        hasBlockAddon,
        registerInput,
        focusInput,
        registerBlockAddon,
        registerChildInvalid,
      }}
    >
      <View
        role={own.role ?? "group"}
        disabled={own.disabled}
        {...rest}
        class={cn(
          GROUP_BASE_CLASSES,
          hasBlockAddon() ? "flex-col items-stretch" : "flex-row items-center",
          isInvalid() ? "border-destructive" : "border-border",
          own.class,
        )}
      >
        {own.children}
      </View>
    </InputGroupContext.Provider>
  );
}

/**
 * Addon container positioned at `inline-start`, `inline-end`, `block-start`, or `block-end`.
 * Pressing the addon forwards focus to the registered inner `InputGroupInput` or `InputGroupTextarea`.
 */
export function InputGroupAddon(props: InputGroupAddonProps) {
  const [own, rest] = split(props, [
    "align",
    "disabled",
    "focusable",
    "onPress",
    "class",
    "children",
  ]);
  const ctx = InputGroupContext();
  const align = (): InputGroupAddonAlign => own.align ?? "inline-start";
  const isDisabled = () => Boolean(own.disabled) || ctx.disabled();

  effect(() => {
    const currentAlign = align();
    if (currentAlign === "block-start" || currentAlign === "block-end") {
      const unregister = ctx.registerBlockAddon();
      return unregister;
    }
    return undefined;
  });

  return (
    <View
      focusable={own.focusable ?? false}
      disabled={isDisabled()}
      {...rest}
      onPress={(e) => {
        if (isDisabled()) {
          return;
        }
        own.onPress?.(e);
        ctx.focusInput();
      }}
      class={inputGroupAddonVariants({
        align: align(),
        class: own.class,
      })}
    >
      {own.children}
    </View>
  );
}

/** Compact inline action button inside an `InputGroupAddon`. */
export function InputGroupButton(props: InputGroupButtonProps) {
  const [own, rest] = split(props, [
    "size",
    "variant",
    "disabled",
    "class",
    "children",
  ]);
  const ctx = InputGroupContext();
  const size = (): InputGroupButtonSize => own.size ?? "xs";
  const isDisabled = () => Boolean(own.disabled) || ctx.disabled();

  return (
    <Button
      {...rest}
      variant={own.variant ?? "noShadow"}
      size={size()}
      disabled={isDisabled()}
      class={cn(
        inputGroupButtonVariants({ size: size() }),
        ctx.disabled() && "disabled:opacity-100",
        own.class,
      )}
    >
      {own.children}
    </Button>
  );
}

const GROUP_TEXT_CHILD_CLASSES = "text-sm font-medium text-foreground leading-none";

/** Static text or icon-label wrapper inside an `InputGroupAddon`. */
export function InputGroupText(props: InputGroupTextProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <View
      {...rest}
      class={cn(
        "flex flex-row items-center gap-1.5 text-sm font-medium text-foreground",
        own.class,
      )}
    >
      {wrapPrimitiveTextChildren(own.children, GROUP_TEXT_CHILD_CLASSES)}
    </View>
  );
}

/** Single-line `Input` stripped of outer border/shadow so it sits flush inside `InputGroup`. */
export function InputGroupInput(props: InputGroupInputProps) {
  const [own, rest] = split(props, [
    "ref",
    "disabled",
    "invalid",
    "class",
  ]);
  const ctx = InputGroupContext();
  const isDisabled = () => Boolean(own.disabled) || ctx.disabled();
  const isInvalid = () => Boolean(own.invalid) || ctx.invalid();

  effect(() => {
    if (own.invalid) {
      return ctx.registerChildInvalid();
    }
    return undefined;
  });

  cleanup(() => {
    ctx.registerInput(undefined);
  });

  const handleRef = (node: InputRef) => {
    ctx.registerInput(node);
    if (typeof own.ref === "function") {
      own.ref(node);
    }
  };

  return (
    <Input
      {...rest}
      ref={handleRef}
      disabled={isDisabled()}
      invalid={isInvalid()}
      class={cn(
        ctx.hasBlockAddon() ? "w-full" : "flex-1 min-w-0",
        "h-9 border-0 rounded-none bg-transparent shadow-none focus-visible:ring-0 focus-visible:ring-offset-0",
        ctx.disabled() && "disabled:opacity-100",
        own.class,
      )}
    />
  );
}

/** Multi-line `Textarea` stripped of outer border/shadow so it sits flush inside `InputGroup`. */
export function InputGroupTextarea(props: InputGroupTextareaProps) {
  const [own, rest] = split(props, [
    "ref",
    "disabled",
    "invalid",
    "class",
  ]);
  const ctx = InputGroupContext();
  const isDisabled = () => Boolean(own.disabled) || ctx.disabled();
  const isInvalid = () => Boolean(own.invalid) || ctx.invalid();

  effect(() => {
    if (own.invalid) {
      return ctx.registerChildInvalid();
    }
    return undefined;
  });

  cleanup(() => {
    ctx.registerInput(undefined);
  });

  const handleRef = (node: InputRef) => {
    ctx.registerInput(node);
    if (typeof own.ref === "function") {
      own.ref(node);
    }
  };

  return (
    <Textarea
      {...rest}
      ref={handleRef}
      disabled={isDisabled()}
      invalid={isInvalid()}
      class={cn(
        ctx.hasBlockAddon() ? "w-full" : "flex-1 min-w-0",
        "min-h-20 border-0 rounded-none bg-transparent shadow-none py-2.5 focus-visible:ring-0 focus-visible:ring-offset-0",
        ctx.disabled() && "disabled:opacity-100",
        own.class,
      )}
    />
  );
}
