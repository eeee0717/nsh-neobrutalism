import {
  cleanup,
  computed,
  context,
  effect,
  Overlay,
  signal,
  split,
  Text,
  View,
  type JSX,
  type StyleProp,
  type TextProps,
  type ViewStyle,
} from "nsh";
import {
  Button as BaseButton,
  Toast as BaseToast,
  ToastManager as BaseToastManager,
  ToastStack as BaseToastStack,
  type ButtonProps as BaseButtonProps,
  type SwipeDirection,
  type ToastAdvance,
  type ToastMotion,
  type ToastProps as BaseToastProps,
  type ToastStackProps,
  type ToastTransitionStatus,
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
import { mergeStyleProps } from "../internal/style";
import { Button, type ButtonProps } from "./Button";

export type ToastVariant =
  | "default"
  | "success"
  | "info"
  | "warning"
  | "error"
  | "loading";

export type ToastPosition =
  | "topLeft"
  | "topCenter"
  | "topRight"
  | "bottomLeft"
  | "bottomCenter"
  | "bottomRight";

export interface ToastActionConfig {
  /** Button label text. */
  label: string;
  /** Callback invoked when the action button is pressed. */
  onPress: () => void;
  /** Whether pressing the action also dismisses the toast (default `true`). */
  dismissOnPress?: boolean;
  /** Optional `testID` forwarded to `ToastAction`. */
  testID?: string;
}

export interface ToastData {
  /** Unique toast identifier (auto-generated when omitted from `ToastInput`). */
  id: string;
  /** Visual variant (`"default"`, `"success"`, `"info"`, `"warning"`, `"error"`, `"loading"`). */
  variant: ToastVariant;
  /** Primary title content. */
  title?: JSX.Element;
  /** Secondary description content. */
  description?: JSX.Element;
  /** Auto-dismiss timeout in milliseconds (`Infinity` or `null` disables auto-dismiss). */
  timeout?: number | null;
  /** Optional action button configuration. */
  action?: ToastActionConfig;
  /** Whether to show the dismiss close button (default `true`). */
  dismissible?: boolean;
  /** Optional per-toast Chrome Icon override (`null` or `false` hides the status icon). */
  icon?: JSX.Element;
  /** Explicit accessibility label override. */
  accessibilityLabel?: string;
  /** Optional `testID` forwarded to the rendered `Toast`. */
  testID?: string;
  /** Optional extra Tailwind classes appended to this toast. */
  class?: string;
  /** Optional callback fired when this toast begins dismissal. */
  onDismiss?: () => void;
}

export type ToastInput =
  | string
  | (Omit<Partial<ToastData>, "variant"> & {
      variant?: ToastVariant;
    });

export interface ToastPromiseOptions<T = unknown, E = unknown> {
  /** Toast displayed while the promise is pending (`variant: "loading"`). */
  loading: ToastInput;
  /** Toast displayed when the promise resolves (`variant: "success"`). */
  success: ToastInput | ((value: T) => ToastInput);
  /** Toast displayed when the promise rejects (`variant: "error"`). */
  error: ToastInput | ((error: E) => ToastInput);
}

export interface ManagedToastEntry {
  id: string;
  value: ToastData;
  status: ToastTransitionStatus;
}

export interface ToastManagerOptions {
  /** Motion tokens passed to underlying `nsh/base` `ToastManager`. */
  motion?: ToastMotion;
  /** Default auto-dismiss timeout in ms for non-loading toasts (default `4000`). */
  timeout?: number | null;
  /** Default visible toast cap when `visible()` is called without an explicit limit (default `3`). */
  limit?: number;
}

export interface NeobrutalismToastManager {
  /** Add (or replace by `id`) a toast and return its id. */
  add(input: ToastInput): string;
  /** Alias for `add(input)`. */
  push(input: ToastInput): string;
  /** Push a `"success"` toast and return its id. */
  success(input: ToastInput): string;
  /** Push an `"info"` toast and return its id. */
  info(input: ToastInput): string;
  /** Push a `"warning"` toast and return its id. */
  warning(input: ToastInput): string;
  /** Push an `"error"` toast and return its id. */
  error(input: ToastInput): string;
  /** Push a `"loading"` toast (default `timeout: Infinity`) and return its id. */
  loading(input: ToastInput): string;
  /** Show a loading toast, then replace it in-place with success or error when the promise settles. */
  promise<T>(
    promise: Promise<T> | (() => Promise<T>),
    options: ToastPromiseOptions<T>,
  ): Promise<T>;
  /** Update a mounted toast in place, preserving unspecified fields. Returns `true` if found. */
  update(id: string, patch: Partial<Omit<ToastData, "id">>): boolean;
  /** Begin exit transition of toast `id`; returns whether its state changed. */
  dismiss(id: string): boolean;
  /** Begin exit transition of every non-ending toast; returns their ids. */
  dismissAll(): string[];
  /** Advance lifecycle clocks (pausing timeouts while `paused` is true). */
  advance(paused?: boolean): ToastAdvance;
  /** Reactive accessor returning up to `limit` newest non-ending toasts plus ending ones (oldest first). */
  visible(limit?: number): ManagedToastEntry[];
  /** Reactive accessor returning all mounted toasts (oldest first). */
  entries(): ManagedToastEntry[];
  /** Look up a mounted toast's data by id. */
  get(id: string): ToastData | null;
  /** Reactive count of mounted toasts (ending ones included). */
  len(): number;
  /** Reactive check whether no toasts are mounted. */
  isEmpty(): boolean;
  /** Dispose the underlying Rust `ToastManager`. */
  dispose(): void;
}

export interface ToastIcons {
  default?: JSX.Element;
  success?: JSX.Element;
  info?: JSX.Element;
  warning?: JSX.Element;
  error?: JSX.Element;
  loading?: JSX.Element;
}

export interface ToastFunction {
  (input: ToastInput): string;
  add(input: ToastInput): string;
  push(input: ToastInput): string;
  success(input: ToastInput): string;
  info(input: ToastInput): string;
  warning(input: ToastInput): string;
  error(input: ToastInput): string;
  loading(input: ToastInput): string;
  promise<T>(
    promise: Promise<T> | (() => Promise<T>),
    options: ToastPromiseOptions<T>,
  ): Promise<T>;
  update(id: string, patch: Partial<Omit<ToastData, "id">>): boolean;
  dismiss(id?: string): boolean | string[];
  dismissAll(): string[];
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

const DEFAULT_TOAST_TIMEOUT = 4000;
const DEFAULT_TOAST_LIMIT = 3;
const ADVANCE_INTERVAL_MS = 50;

const BASE_TOAST_CLASSES =
  "w-full border-2 border-border rounded-(--radius) shadow-[4px_4px_0_0_var(--border)] p-4 flex flex-row items-start gap-3";

const VARIANT_CLASSES: Record<ToastVariant, string> = {
  default: "bg-primary text-primary-foreground",
  success: "bg-primary text-primary-foreground",
  info: "bg-primary text-primary-foreground",
  warning: "bg-primary text-primary-foreground",
  // NSH default-theme.json defines `destructive` and `foreground` (not `destructive-foreground`).
  error: "bg-destructive text-foreground",
  loading: "bg-primary text-primary-foreground",
};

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
  transitionDuration: 150,
};

const CLOSE_TRANSITION_STYLE: ViewStyle = {
  transitionProperty: "transform, box-shadow",
  transitionDuration: 150,
};

/** Compute Neobrutalism `Toast` Tailwind classes for a given variant. */
export function toastVariants(options?: {
  variant?: ToastVariant;
  class?: string;
}): string {
  const variant = options?.variant ?? "default";
  return cn(BASE_TOAST_CLASSES, VARIANT_CLASSES[variant], options?.class);
}

let toastIdCounter = 0;

function nextToastId(): string {
  toastIdCounter += 1;
  return `nsh-toast-${toastIdCounter}`;
}

function toBaseTimeout(timeout: number | null | undefined): number | null {
  if (timeout === null || timeout === undefined || !Number.isFinite(timeout)) {
    return null;
  }
  return timeout;
}

function normalizeToastInput(
  input: ToastInput,
  forcedVariant: ToastVariant | undefined,
  defaultTimeout: number | null,
  forcedId?: string,
): ToastData {
  if (typeof input === "string") {
    const variant = forcedVariant ?? "default";
    return {
      id: forcedId ?? nextToastId(),
      variant,
      title: input,
      timeout: variant === "loading" ? Infinity : defaultTimeout,
      dismissible: true,
    };
  }

  const variant = forcedVariant ?? input.variant ?? "default";
  const timeout =
    input.timeout !== undefined
      ? input.timeout
      : variant === "loading"
        ? Infinity
        : defaultTimeout;

  return {
    ...input,
    id: forcedId ?? input.id ?? nextToastId(),
    variant,
    timeout,
    dismissible: input.dismissible ?? true,
  };
}

function synthesizeAccessibilityLabel(data: ToastData): string | undefined {
  if (data.accessibilityLabel !== undefined) {
    return data.accessibilityLabel;
  }
  const parts: string[] = [];
  if (typeof data.title === "string" || typeof data.title === "number") {
    const text = String(data.title).trim();
    if (text.length > 0) {
      parts.push(text);
    }
  }
  if (typeof data.description === "string" || typeof data.description === "number") {
    const text = String(data.description).trim();
    if (text.length > 0) {
      parts.push(text);
    }
  }
  return parts.length > 0 ? parts.join(". ") : undefined;
}

function renderDefaultVariantIcon(variant: ToastVariant): JSX.Element | null {
  switch (variant) {
    case "success":
      return <Icon icon={CircleCheck} size={18} />;
    case "info":
      return <Icon icon={Info} size={18} />;
    case "warning":
      return <Icon icon={TriangleAlert} size={18} />;
    case "error":
      return <Icon icon={OctagonX} size={18} />;
    case "loading":
      return <Icon icon={LoaderCircle} size={18} class="animate-spin" />;
    case "default":
    default:
      return null;
  }
}

/**
 * Create a reactive Neobrutalism toast manager wrapping `nsh/base` `ToastManager`.
 * Side-effect-free: timers run only while a `<Toaster>` is mounted with active toasts.
 */
export function createToastManager(
  options?: ToastManagerOptions,
  onDispose?: () => void,
): NeobrutalismToastManager {
  const inner = new BaseToastManager(options?.motion ?? null);
  const dataById = new Map<string, ToastData>();
  const defaultTimeout =
    options?.timeout !== undefined ? options.timeout : DEFAULT_TOAST_TIMEOUT;
  const defaultLimit = options?.limit ?? DEFAULT_TOAST_LIMIT;
  const version = signal(0);
  let disposed = false;

  const bump = () => {
    version.update((v) => v + 1);
  };

  const mapEntries = (
    rawEntries: ReturnType<BaseToastManager["entries"]>,
  ): ManagedToastEntry[] =>
    rawEntries.map((entry) => ({
      id: entry.id,
      status: entry.status,
      value: dataById.get(entry.id) as ToastData,
    }));

  const pushNormalized = (
    input: ToastInput,
    forcedVariant?: ToastVariant,
    forcedId?: string,
  ): string => {
    const data = normalizeToastInput(input, forcedVariant, defaultTimeout, forcedId);
    if (disposed) {
      return data.id;
    }
    dataById.set(data.id, data);
    inner.push(data.id, data.id, { timeout: toBaseTimeout(data.timeout) });
    bump();
    return data.id;
  };

  const add = (input: ToastInput): string => pushNormalized(input);
  const success = (input: ToastInput): string => pushNormalized(input, "success");
  const info = (input: ToastInput): string => pushNormalized(input, "info");
  const warning = (input: ToastInput): string => pushNormalized(input, "warning");
  const error = (input: ToastInput): string => pushNormalized(input, "error");
  const loading = (input: ToastInput): string => pushNormalized(input, "loading");

  const promise = <T,>(
    promiseOrFactory: Promise<T> | (() => Promise<T>),
    promiseOptions: ToastPromiseOptions<T>,
  ): Promise<T> => {
    const pending =
      typeof promiseOrFactory === "function" ? promiseOrFactory() : promiseOrFactory;
    const id = loading(promiseOptions.loading);

    pending.then(
      (value) => {
        if (disposed) {
          return;
        }
        const resolved =
          typeof promiseOptions.success === "function"
            ? promiseOptions.success(value)
            : promiseOptions.success;
        pushNormalized(resolved, "success", id);
      },
      (err) => {
        if (disposed) {
          return;
        }
        const rejected =
          typeof promiseOptions.error === "function"
            ? promiseOptions.error(err)
            : promiseOptions.error;
        pushNormalized(rejected, "error", id);
      },
    );

    return pending;
  };

  const update = (id: string, patch: Partial<Omit<ToastData, "id">>): boolean => {
    if (disposed || inner.get(id) === null) {
      return false;
    }
    const existing = dataById.get(id);
    if (!existing) {
      return false;
    }
    const nextVariant = patch.variant ?? existing.variant;
    const nextTimeout =
      patch.timeout !== undefined
        ? patch.timeout
        : existing.variant === "loading" && nextVariant !== "loading"
          ? defaultTimeout
          : nextVariant === "loading" && existing.variant !== "loading"
            ? Infinity
            : existing.timeout;
    const nextData: ToastData = {
      ...existing,
      ...patch,
      id,
      variant: nextVariant,
      timeout: nextTimeout,
    };
    dataById.set(id, nextData);
    inner.push(id, id, { timeout: toBaseTimeout(nextTimeout) });
    bump();
    return true;
  };

  const dismiss = (id: string): boolean => {
    if (disposed) {
      return false;
    }
    const existing = dataById.get(id);
    const changed = inner.dismiss(id);
    if (changed) {
      bump();
      existing?.onDismiss?.();
    }
    return changed;
  };

  const dismissAll = (): string[] => {
    if (disposed) {
      return [];
    }
    const ids = inner.dismissAll();
    if (ids.length > 0) {
      bump();
      for (const id of ids) {
        dataById.get(id)?.onDismiss?.();
      }
    }
    return ids;
  };

  const advance = (paused?: boolean): ToastAdvance => {
    if (disposed) {
      return { changed: false, presented: [], ending: [], removed: [] };
    }
    const result = inner.advance(paused ?? false);
    if (result.ending.length > 0) {
      for (const id of result.ending) {
        dataById.get(id)?.onDismiss?.();
      }
    }
    const removed = result.removed.map((entry) => {
      const value = dataById.get(entry.id) ?? null;
      dataById.delete(entry.id);
      return { id: entry.id, status: entry.status, value };
    });
    if (result.changed) {
      bump();
    }
    return {
      changed: result.changed,
      presented: result.presented,
      ending: result.ending,
      removed,
    };
  };

  const entries = (): ManagedToastEntry[] => {
    version();
    if (disposed) {
      return [];
    }
    return mapEntries(inner.entries());
  };

  const visible = (limit?: number): ManagedToastEntry[] => {
    version();
    if (disposed) {
      return [];
    }
    return mapEntries(inner.visible(limit ?? defaultLimit));
  };

  const get = (id: string): ToastData | null => {
    version();
    if (disposed || inner.get(id) === null) {
      return null;
    }
    return dataById.get(id) ?? null;
  };

  const len = (): number => {
    version();
    if (disposed) {
      return 0;
    }
    return inner.len();
  };

  const isEmpty = (): boolean => {
    version();
    if (disposed) {
      return true;
    }
    return inner.isEmpty();
  };

  const dispose = (): void => {
    if (disposed) {
      return;
    }
    disposed = true;
    dataById.clear();
    inner.dispose();
    bump();
    onDispose?.();
  };

  return {
    add,
    push: add,
    success,
    info,
    warning,
    error,
    loading,
    promise,
    update,
    dismiss,
    dismissAll,
    advance,
    visible,
    entries,
    get,
    len,
    isEmpty,
    dispose,
  };
}

let defaultToastManager: NeobrutalismToastManager | null = null;

function getDefaultToastManager(
  initOptions?: ToastManagerOptions,
): NeobrutalismToastManager {
  if (!defaultToastManager) {
    defaultToastManager = createToastManager(initOptions, () => {
      defaultToastManager = null;
    });
  }
  return defaultToastManager;
}

const ToastManagerContext = context<NeobrutalismToastManager | null>(null);

/** Access the nearest `<Toaster>` toast manager, falling back to the lazy shared default manager. */
export function useToastManager(): NeobrutalismToastManager {
  return ToastManagerContext() ?? getDefaultToastManager();
}

/** Lazy, side-effect-free imperative toast helper backed by the shared default manager. */
export const toast: ToastFunction = Object.assign(
  (input: ToastInput): string => getDefaultToastManager().add(input),
  {
    add: (input: ToastInput): string => getDefaultToastManager().add(input),
    push: (input: ToastInput): string => getDefaultToastManager().push(input),
    success: (input: ToastInput): string => getDefaultToastManager().success(input),
    info: (input: ToastInput): string => getDefaultToastManager().info(input),
    warning: (input: ToastInput): string => getDefaultToastManager().warning(input),
    error: (input: ToastInput): string => getDefaultToastManager().error(input),
    loading: (input: ToastInput): string => getDefaultToastManager().loading(input),
    promise: <T,>(
      promiseOrFactory: Promise<T> | (() => Promise<T>),
      options: ToastPromiseOptions<T>,
    ): Promise<T> => getDefaultToastManager().promise(promiseOrFactory, options),
    update: (id: string, patch: Partial<Omit<ToastData, "id">>): boolean =>
      getDefaultToastManager().update(id, patch),
    dismiss: (id?: string): boolean | string[] =>
      id !== undefined
        ? getDefaultToastManager().dismiss(id)
        : getDefaultToastManager().dismissAll(),
    dismissAll: (): string[] => getDefaultToastManager().dismissAll(),
  },
);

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

  const activeManager = (): NeobrutalismToastManager =>
    own.manager ?? getDefaultToastManager({ motion: own.motion, limit: own.limit });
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
            class={cn("w-80 max-w-full", own.class)}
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
      endingClass={own.endingClass !== undefined ? own.endingClass : "opacity-0"}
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
      class={cn("text-sm font-medium leading-relaxed opacity-90", own.class)}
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
      style={mergeStyleProps(CLOSE_TRANSITION_STYLE, own.style)}
      class={cn(
        "shrink-0 size-6 flex items-center justify-center rounded-(--radius) border-2 border-transparent hover:border-border focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50",
        own.class,
      )}
    >
      {own.children !== undefined ? own.children : (own.icon ?? <Icon icon={X} size={14} />)}
    </BaseButton>
  );
}
