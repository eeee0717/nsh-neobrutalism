import {
  cleanup,
  computed,
  context,
  effect,
  Overlay,
  reduceMotion,
  signal,
  split,
  Text,
  View,
  windowSize,
  type JSX,
  type StyleProp,
  type TextProps,
  type ViewStyle,
} from "nsh";
import {
  Button as BaseButton,
  Toast as BaseToast,
  ToastStack as BaseToastStack,
  type ButtonProps as BaseButtonProps,
  type SwipeDirection,
  type ToastProps as BaseToastProps,
  type ToastStackProps,
} from "nsh/base";
import { Icon } from "nsh-icon";
import {
  CircleCheck,
  Info,
  LoaderCircle,
  OctagonX,
  TriangleAlert,
  X,
} from "nsh-icon-lucide";
import { cn } from "../cn";
import { mergeStyleProps, PRESS_TRANSITION_STYLE } from "../internal/style";
import {
  configureDefaultToastManager,
  createToastManager,
  DEFAULT_TOAST_LIMIT,
  getDefaultToastManager,
  synthesizeAccessibilityLabel,
  toast,
  type ManagedToastEntry,
  type NeobrutalismToastManager,
  type ToastActionConfig,
  type ToastData,
  type ToastFunction,
  type ToastInput,
  type ToastManagerOptions,
  type ToastPosition,
  type ToastPromiseOptions,
  type ToastVariant,
} from "../internal/toast-manager";
import { Button, type ButtonProps } from "./Button";

export {
  createToastManager,
  toast,
  type ManagedToastEntry,
  type NeobrutalismToastManager,
  type ToastActionConfig,
  type ToastData,
  type ToastFunction,
  type ToastInput,
  type ToastManagerOptions,
  type ToastPosition,
  type ToastPromiseOptions,
  type ToastVariant,
};

export interface ToastIcons {
  default?: JSX.Element;
  success?: JSX.Element;
  info?: JSX.Element;
  warning?: JSX.Element;
  error?: JSX.Element;
  loading?: JSX.Element;
}

export interface ToasterProps
  extends Omit<ToastStackProps, "placement" | "children"> {
  /** Custom toast manager created via `createToastManager()`; defaults to the shared lazy manager. */
  manager?: NeobrutalismToastManager;
  /** Viewport corner/edge position (default `"bottomRight"`). */
  position?: ToastPosition;
  /** Maximum number of visible non-ending toasts (default `3`). */
  limit?: number;
  /** Default swipe-to-dismiss direction (default `"right"`, `null` disables). */
  swipeDirection?: SwipeDirection | null;
  /** Drag distance threshold in points before swipe dismisses (default `50`). */
  swipeThreshold?: number;
  /** Per-variant Chrome Icon overrides (`null` or `false` hides a variant's default icon). */
  icons?: ToastIcons;
  /** Override the default `X` Chrome Icon in `ToastClose`. */
  closeIcon?: JSX.Element;
  /** Extra Tailwind classes appended to the outer `<Overlay>`. */
  overlayClass?: string;
  /** Extra styles merged onto the outer `<Overlay>`. */
  overlayStyle?: StyleProp<ViewStyle>;
  /** Optional `testID` forwarded to the outer `<Overlay>`. */
  overlayTestID?: string;
  /** Optional app subtree receiving this Toaster's manager via `useToastManager()`. */
  children?: JSX.Element;
}

export interface ToastProps extends BaseToastProps {
  /** Visual variant (default `"default"`). */
  variant?: ToastVariant;
  /** Leading status icon override (`null` or `false` hides the variant's default icon). */
  icon?: JSX.Element;
  /** Optional trailing action slot (e.g. `<ToastAction />`). */
  action?: JSX.Element;
  /** Optional trailing close slot (e.g. `<ToastClose />`). */
  close?: JSX.Element;
}

export interface ToastTitleProps extends TextProps {}
export interface ToastDescriptionProps extends TextProps {}
export interface ToastActionProps extends ButtonProps {}
export interface ToastCloseProps extends BaseButtonProps {
  /** Override the default `X` Chrome Icon. */
  icon?: JSX.Element;
}

const ADVANCE_INTERVAL_MS = 50;

const BASE_TOAST_CLASSES =
  "w-full border-2 border-border rounded-(--radius) bg-background text-foreground p-4 flex flex-row items-start gap-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

// Centered positions use `left-0 right-0 items-center` instead of `self-center` per ADR-0004.
const POSITION_OVERLAY_CLASSES: Record<ToastPosition, string> = {
  topLeft: "top-0 left-0 items-start",
  topCenter: "top-0 left-0 right-0 items-center",
  topRight: "top-0 right-0 items-end",
  bottomLeft: "bottom-0 left-0 items-start",
  bottomCenter: "bottom-0 left-0 right-0 items-center",
  bottomRight: "bottom-0 right-0 items-end",
};

const OVERLAY_BASE_STYLE: ViewStyle = {
  pointerEvents: "box-none",
};

// Scope toast opacity/transform transitions away from `background-color` so palette switches snap immediately.
const TOAST_TRANSITION_STYLE: ViewStyle = {
  transitionProperty: "opacity, transform",
  transitionDuration: 500,
  transitionTimingFunction: "ease",
};

/** Compute Neobrutalism `Toast` Tailwind classes for a given variant. */
export function toastVariants(options?: {
  variant?: ToastVariant;
  class?: string;
}): string {
  return cn(BASE_TOAST_CLASSES, options?.class);
}

function renderDefaultVariantIcon(variant: ToastVariant): JSX.Element | null {
  switch (variant) {
    case "success":
      return <Icon icon={CircleCheck} size={16} />;
    case "info":
      return <Icon icon={Info} size={16} />;
    case "warning":
      return <Icon icon={TriangleAlert} size={16} />;
    case "error":
      return <Icon icon={OctagonX} size={16} />;
    case "loading":
      return <Icon icon={LoaderCircle} size={16} class="animate-spin" />;
    case "default":
    default:
      return null;
  }
}

const ToastManagerContext = context<NeobrutalismToastManager | null>(null);

/** Access the nearest `<Toaster>` toast manager, falling back to the lazy shared default manager. */
export function useToastManager(): NeobrutalismToastManager {
  return ToastManagerContext() ?? getDefaultToastManager();
}

/**
 * Overlay-mounted Neobrutalist toast stack host wrapping `nsh` `<Overlay>` and `nsh/base` `<ToastStack>`.
 * Runs `manager.advance(paused)` only while toasts exist and cleans up automatically on idle or unmount.
 */
export function Toaster(props: ToasterProps) {
  const [own, rest] = split(props, [
    "manager",
    "position",
    "limit",
    "motion",
    "closeOnEscape",
    "swipeDirection",
    "swipeThreshold",
    "icons",
    "closeIcon",
    "overlayClass",
    "overlayStyle",
    "overlayTestID",
    "onExpandedChange",
    "onCancel",
    "class",
    "children",
  ]);

  if (!own.manager && (own.motion !== undefined || own.limit !== undefined)) {
    configureDefaultToastManager({ motion: own.motion, limit: own.limit });
  }

  effect(() => {
    if (!own.manager && (own.motion !== undefined || own.limit !== undefined)) {
      configureDefaultToastManager({ motion: own.motion, limit: own.limit });
    }
  });

  const activeManager = (): NeobrutalismToastManager =>
    own.manager ?? getDefaultToastManager();
  const position = (): ToastPosition => own.position ?? "bottomRight";
  const limit = (): number => own.limit ?? DEFAULT_TOAST_LIMIT;
  const visibleEntries = computed(() => activeManager().visible(limit()));

  const expanded = signal(false);
  let timerId: number | undefined;

  const stopTimer = () => {
    if (timerId !== undefined) {
      clearInterval(timerId);
      timerId = undefined;
    }
  };

  const startTimer = () => {
    if (timerId !== undefined) {
      return;
    }
    timerId = setInterval(() => {
      const mgr = activeManager();
      mgr.advance(expanded());
      if (mgr.isEmpty()) {
        stopTimer();
      }
    }, ADVANCE_INTERVAL_MS);
  };

  effect(() => {
    const mgr = activeManager();
    if (mgr.isEmpty()) {
      if (expanded()) {
        expanded.set(false);
        own.onExpandedChange?.({ expanded: false });
      }
      stopTimer();
    } else {
      startTimer();
    }
  });

  cleanup(() => {
    stopTimer();
  });

  const dismissNewest = () => {
    const current = visibleEntries();
    for (let i = current.length - 1; i >= 0; i -= 1) {
      if (current[i].status !== "ending") {
        activeManager().dismiss(current[i].id);
        return;
      }
    }
  };

  return (
    <ToastManagerContext.Provider value={activeManager()}>
      {own.children ?? null}
      <If when={visibleEntries().length > 0}>
        <Overlay
          testID={own.overlayTestID}
          style={mergeStyleProps<ViewStyle>(OVERLAY_BASE_STYLE, own.overlayStyle)}
          class={cn("p-4", POSITION_OVERLAY_CLASSES[position()], own.overlayClass)}
        >
          <BaseToastStack
            {...rest}
            placement={position()}
            motion={own.motion}
            closeOnEscape={own.closeOnEscape ?? true}
            style={mergeStyleProps({ maxWidth: Math.max(0, windowSize().width - 32) }, rest.style)}
            class={cn("w-96 max-w-full", own.class)}
            onExpandedChange={(event) => {
              expanded.set(event.expanded);
              own.onExpandedChange?.(event);
            }}
            onCancel={() => {
              dismissNewest();
              own.onCancel?.();
            }}
          >
            <Each of={visibleEntries()} key={(entry) => entry.id}>
              {(entry) => {
                const data = computed(() => entry().value);
                const resolvedIcon = computed(() => {
                  const current = data();
                  if (current.icon !== undefined) {
                    return current.icon;
                  }
                  return own.icons?.[current.variant];
                });

                return (
                  <Toast
                    testID={data().testID}
                    variant={data().variant}
                    icon={resolvedIcon()}
                    transitionStatus={entry().status}
                    startingClass={position().startsWith("top") ? "-translate-y-[150%] opacity-0" : "translate-y-[150%] opacity-0"}
                    endingClass={position().startsWith("top") ? "-translate-y-[150%] opacity-0" : "translate-y-[150%] opacity-0"}
                    style={own.motion?.exitDuration != null ? { transitionDuration: own.motion.exitDuration } : undefined}
                    swipeDirection={
                      own.swipeDirection === undefined ? "right" : own.swipeDirection
                    }
                    swipeThreshold={own.swipeThreshold}
                    accessibilityLabel={synthesizeAccessibilityLabel(data())}
                    class={data().class}
                    onDismissRequest={() => activeManager().dismiss(entry().id)}
                    action={
                      data().action ? (
                        <ToastAction
                          testID={data().action?.testID}
                          label={data().action?.label}
                          onPress={() => {
                            const action = data().action;
                            if (!action) {
                              return;
                            }
                            action.onPress();
                            if (action.dismissOnPress ?? true) {
                              activeManager().dismiss(entry().id);
                            }
                          }}
                        />
                      ) : undefined
                    }
                    close={
                      data().dismissible !== false ? (
                        <ToastClose
                          icon={own.closeIcon}
                          onPress={() => activeManager().dismiss(entry().id)}
                        />
                      ) : undefined
                    }
                  >
                    <If
                      when={
                        data().title !== undefined &&
                        data().title !== null &&
                        data().title !== false
                      }
                    >
                      <If
                        when={
                          typeof data().title === "string" ||
                          typeof data().title === "number"
                        }
                        else={data().title}
                      >
                        <ToastTitle>{String(data().title)}</ToastTitle>
                      </If>
                    </If>
                    <If
                      when={
                        data().description !== undefined &&
                        data().description !== null &&
                        data().description !== false
                      }
                    >
                      <If
                        when={
                          typeof data().description === "string" ||
                          typeof data().description === "number"
                        }
                        else={data().description}
                      >
                        <ToastDescription>{String(data().description)}</ToastDescription>
                      </If>
                    </If>
                  </Toast>
                );
              }}
            </Each>
          </BaseToastStack>
        </Overlay>
      </If>
    </ToastManagerContext.Provider>
  );
}

/** Neobrutalist toast item wrapping `nsh/base` `Toast` with status Chrome Icons and optional action/close slots. */
export function Toast(props: ToastProps) {
  const [own, rest] = split(props, [
    "variant",
    "icon",
    "action",
    "close",
    "startingClass",
    "endingClass",
    "swipingClass",
    "class",
    "style",
    "children",
  ]);

  const resolvedIcon = computed(() => {
    if (own.icon !== undefined) {
      return own.icon === false ? null : own.icon;
    }
    return renderDefaultVariantIcon(own.variant ?? "default");
  });

  const actionSlot = computed(() => (own.action === false ? null : own.action));
  const closeSlot = computed(() => (own.close === false ? null : own.close));

  return (
    <BaseToast
      {...rest}
      startingClass={reduceMotion() ? null : own.startingClass === undefined ? "translate-y-[150%] opacity-0" : own.startingClass}
      endingClass={reduceMotion() ? null : own.endingClass === undefined ? "translate-y-[150%] opacity-0" : own.endingClass}
      swipingClass={own.swipingClass !== undefined ? own.swipingClass : "transition-none"}
      style={mergeStyleProps(TOAST_TRANSITION_STYLE, own.style)}
      class={toastVariants({ variant: own.variant, class: own.class })}
    >
      <If when={resolvedIcon() !== null && resolvedIcon() !== undefined}>
        <View class="shrink-0 pt-0.5">{resolvedIcon()}</View>
      </If>
      <View class="flex-1 min-w-0 flex flex-col gap-1">{own.children}</View>
      <If when={actionSlot() !== null && actionSlot() !== undefined}>
        <View class="shrink-0 self-center">{actionSlot()}</View>
      </If>
      <If when={closeSlot() !== null && closeSlot() !== undefined}>
        <View class="shrink-0">{closeSlot()}</View>
      </If>
    </BaseToast>
  );
}

/** Bold title text inside `Toast`. */
export function ToastTitle(props: ToastTitleProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <Text
      {...rest}
      class={cn("text-sm font-bold leading-snug tracking-tight", own.class)}
    >
      {own.children}
    </Text>
  );
}

/** Secondary description text inside `Toast`. */
export function ToastDescription(props: ToastDescriptionProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <Text
      {...rest}
      class={cn("text-sm font-medium leading-snug", own.class)}
    >
      {own.children}
    </Text>
  );
}

/** Action button inside `Toast`, defaulting to crisp `neutral` `xs` Neobrutalism `Button`. */
export function ToastAction(props: ToastActionProps) {
  const [own, rest] = split(props, ["variant", "size", "class"]);

  return (
    <Button
      {...rest}
      variant={own.variant ?? "neutral"}
      size={own.size ?? "xs"}
      class={cn("shrink-0", own.class)}
    />
  );
}

/** Focusable dismiss button inside `Toast` with `X` Chrome Icon and `focus-visible:ring-offset-2`. */
export function ToastClose(props: ToastCloseProps) {
  const [own, rest] = split(props, [
    "icon",
    "accessibilityLabel",
    "class",
    "style",
    "children",
  ]);

  return (
    <BaseButton
      {...rest}
      accessibilityLabel={own.accessibilityLabel ?? "Close"}
      style={mergeStyleProps(PRESS_TRANSITION_STYLE, own.style)}
      class={cn(
        "shrink-0 size-7 flex items-center justify-center rounded-(--radius) hover:opacity-70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50",
        own.class,
      )}
    >
      {own.children !== undefined ? own.children : (own.icon ?? <Icon icon={X} size={16} />)}
    </BaseButton>
  );
}
