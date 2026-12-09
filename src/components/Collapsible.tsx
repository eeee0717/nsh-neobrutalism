import { context, signal, split, View, type ViewProps, type ViewStyle } from "nsh";
import {
  Button as BaseButton,
  Collapsible as BaseCollapsible,
  type ButtonProps as BaseButtonProps,
  type CollapsibleProps as BaseCollapsibleProps,
} from "nsh/base";
import { cn } from "../cn";
import { wrapPrimitiveTextChildren } from "../internal/children";
import { mergeStyleProps } from "../internal/style";

export type CollapsibleRevealSpring = NonNullable<BaseCollapsibleProps["revealSpring"]>;

export interface CollapsibleProps extends ViewProps {
  /** Controlled expanded state. */
  open?: boolean;
  /** Initial expanded state for uncontrolled mode (default `false`). */
  defaultOpen?: boolean;
  /** Disables toggling via `CollapsibleTrigger`. */
  disabled?: boolean;
  /** Animate expanding and collapsing with `nsh/base` `Collapsible`'s native `reveal` spring (default `false`). */
  reveal?: boolean;
  /** Spring tuning passed to `nsh/base` `Collapsible` when `reveal` is enabled. */
  revealSpring?: CollapsibleRevealSpring | null;
  /** Called when the expanded state changes. */
  onOpenChange?: (open: boolean) => void;
}

export interface CollapsibleTriggerProps extends BaseButtonProps {}

export interface CollapsibleContentProps extends ViewProps {
  /** Override the parent `Collapsible`'s `reveal` setting for this content region. */
  reveal?: boolean;
  /** Override the parent `Collapsible`'s `revealSpring` tuning for this content region. */
  revealSpring?: CollapsibleRevealSpring | null;
}

interface CollapsibleContextValue {
  open: () => boolean;
  disabled: () => boolean;
  reveal: () => boolean;
  revealSpring: () => CollapsibleRevealSpring | null | undefined;
  toggle: () => void;
  setOpen: (next: boolean) => void;
}

const CollapsibleContext = context<CollapsibleContextValue>({
  open: () => false,
  disabled: () => false,
  reveal: () => false,
  revealSpring: () => undefined,
  toggle: () => {},
  setOpen: () => {},
});

// Scope displacement transitions away from `background-color` so palette switches snap immediately.
const SCOPED_TRANSITION_STYLE: ViewStyle = {
  transitionProperty: "transform, box-shadow",
  transitionDuration: 150,
};

/**
 * Root disclosure container bridging `nsh/base` `Collapsible` with context so
 * `CollapsibleTrigger` and `CollapsibleContent` compose in any layout order with
 * controlled (`open`) or uncontrolled (`defaultOpen`) state.
 */
export function Collapsible(props: CollapsibleProps) {
  const [own, rest] = split(props, [
    "open",
    "defaultOpen",
    "disabled",
    "reveal",
    "revealSpring",
    "onOpenChange",
    "class",
    "children",
  ]);

  const internalOpen = signal<boolean>(own.defaultOpen ?? false);
  const isOpen = () => (own.open !== undefined ? own.open : internalOpen());
  const isDisabled = () => Boolean(own.disabled);

  const setOpen = (next: boolean) => {
    if (isDisabled() || next === isOpen()) {
      return;
    }
    if (own.open === undefined) {
      internalOpen.set(next);
    }
    own.onOpenChange?.(next);
  };

  const toggle = () => {
    setOpen(!isOpen());
  };

  return (
    <CollapsibleContext.Provider
      value={{
        open: isOpen,
        disabled: isDisabled,
        reveal: () => Boolean(own.reveal),
        revealSpring: () => own.revealSpring,
        toggle,
        setOpen,
      }}
    >
      <View {...rest} class={cn("flex flex-col gap-2", own.class)}>
        {own.children}
      </View>
    </CollapsibleContext.Provider>
  );
}

/**
 * Pressable trigger inside `Collapsible` with automatic `role="button"`, `expanded`,
 * `disabled`, and `focus-visible:ring-offset-2` wiring supporting pointer press, `Space`, and `Enter`.
 */
export function CollapsibleTrigger(props: CollapsibleTriggerProps) {
  const [own, rest] = split(props, [
    "role",
    "expanded",
    "disabled",
    "onPress",
    "class",
    "style",
    "children",
  ]);

  const ctx = CollapsibleContext();
  const isDisabled = () => Boolean(own.disabled || ctx.disabled());

  return (
    <BaseButton
      {...rest}
      role={own.role ?? "button"}
      expanded={own.expanded !== undefined ? own.expanded : ctx.open()}
      disabled={isDisabled()}
      onPress={() => {
        if (isDisabled()) {
          return;
        }
        ctx.toggle();
        own.onPress?.();
      }}
      style={mergeStyleProps(SCOPED_TRANSITION_STYLE, own.style)}
      class={cn(
        "group self-start flex flex-row items-center justify-center gap-2 rounded-(--radius) border-2 border-border bg-primary text-primary-foreground px-3 py-2 text-sm font-bold shadow-[4px_4px_0_0_var(--border)] hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-none active:translate-x-[4px] active:translate-y-[4px] active:shadow-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50",
        own.class,
      )}
    >
      {wrapPrimitiveTextChildren(own.children, "")}
    </BaseButton>
  );
}

/**
 * Expanding region mounting `nsh/base` `Collapsible` internally so state is preserved
 * across toggles and native `reveal` springs animate height smoothly without leaking
 * borders or padding while closed.
 */
export function CollapsibleContent(props: CollapsibleContentProps) {
  const [own, rest] = split(props, ["reveal", "revealSpring", "class", "style", "children"]);
  const ctx = CollapsibleContext();

  return (
    <BaseCollapsible
      open={ctx.open()}
      reveal={own.reveal !== undefined ? own.reveal : ctx.reveal()}
      revealSpring={own.revealSpring !== undefined ? own.revealSpring : ctx.revealSpring()}
      content={
        <View
          {...rest}
          style={own.style}
          class={cn("flex flex-col gap-2 text-sm text-foreground", own.class)}
        >
          {wrapPrimitiveTextChildren(own.children, "")}
        </View>
      }
    />
  );
}
