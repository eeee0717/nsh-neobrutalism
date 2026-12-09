import { signal, type JSX } from "nsh";
import {
  ToastManager as BaseToastManager,
  type ToastAdvance,
  type ToastMotion,
  type ToastTransitionStatus,
} from "nsh/base";
import { extractPlainText } from "./text";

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

export const DEFAULT_TOAST_TIMEOUT = 4000;
export const DEFAULT_TOAST_LIMIT = 3;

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

function normalizeMotion(motion: ToastMotion | null | undefined): ToastMotion | null {
  return motion ?? null;
}

function motionsEqual(a: ToastMotion | null, b: ToastMotion | null): boolean {
  if (a === b) return true;
  if (a === null || b === null) return false;
  return (
    (a.duration ?? null) === (b.duration ?? null) &&
    (a.exitDuration ?? null) === (b.exitDuration ?? null) &&
    (a.collapsedPeek ?? null) === (b.collapsedPeek ?? null) &&
    (a.expandedGap ?? null) === (b.expandedGap ?? null) &&
    (a.collapsedScaleStep ?? null) === (b.collapsedScaleStep ?? null) &&
    (a.collapsedVisible ?? null) === (b.collapsedVisible ?? null)
  );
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

/** Synthesize a screen-reader label from `accessibilityLabel`, or plain text `title` + `description`. */
export function synthesizeAccessibilityLabel(data: ToastData): string | undefined {
  if (data.accessibilityLabel !== undefined) {
    return data.accessibilityLabel;
  }
  const parts = [
    extractPlainText(data.title),
    extractPlainText(data.description),
  ].filter((part): part is string => part !== undefined);
  return parts.length > 0 ? parts.join(". ") : undefined;
}

interface InternalToastManagerRecord {
  manager: NeobrutalismToastManager;
  configure(options: { motion?: ToastMotion | null; limit?: number }): void;
}

function createInternalToastManager(
  options?: ToastManagerOptions,
  onDispose?: () => void,
): InternalToastManagerRecord {
  let currentMotion = normalizeMotion(options?.motion);
  let inner = new BaseToastManager(currentMotion);
  const dataById = new Map<string, ToastData>();
  const defaultTimeout =
    options?.timeout !== undefined ? options.timeout : DEFAULT_TOAST_TIMEOUT;
  let defaultLimit = options?.limit ?? DEFAULT_TOAST_LIMIT;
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

  const configure = (next: { motion?: ToastMotion | null; limit?: number }): void => {
    if (disposed) {
      return;
    }
    if (next.limit !== undefined) {
      defaultLimit = next.limit;
    }
    if (next.motion === undefined) {
      return;
    }
    const nextMotion = normalizeMotion(next.motion);
    if (motionsEqual(currentMotion, nextMotion)) {
      return;
    }
    const snapshot = inner.entries();
    const nextInner = new BaseToastManager(nextMotion);
    for (const entry of snapshot) {
      const data = dataById.get(entry.id);
      if (!data) {
        continue;
      }
      nextInner.push(entry.id, entry.id, { timeout: toBaseTimeout(data.timeout) });
      if (entry.status === "ending") {
        nextInner.dismiss(entry.id);
      }
    }
    const prevInner = inner;
    inner = nextInner;
    currentMotion = nextMotion ? { ...nextMotion } : null;
    prevInner.dispose();
    if (snapshot.length > 0) {
      bump();
    }
  };

  return {
    manager: {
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
    },
    configure,
  };
}

/**
 * Create a reactive Neobrutalism toast manager wrapping `nsh/base` `ToastManager`.
 * Side-effect-free: timers run only while a `<Toaster>` is mounted with active toasts.
 */
export function createToastManager(
  options?: ToastManagerOptions,
): NeobrutalismToastManager {
  return createInternalToastManager(options).manager;
}

let defaultToastManagerRecord: InternalToastManagerRecord | null = null;

function ensureDefaultToastManagerRecord(
  initOptions?: ToastManagerOptions,
): InternalToastManagerRecord {
  if (!defaultToastManagerRecord) {
    defaultToastManagerRecord = createInternalToastManager(initOptions, () => {
      defaultToastManagerRecord = null;
    });
  }
  return defaultToastManagerRecord;
}

/** Return the lazy shared default toast manager without modifying its configuration. */
export function getDefaultToastManager(): NeobrutalismToastManager {
  return ensureDefaultToastManagerRecord().manager;
}

/**
 * Ensure the shared default toast manager exists and apply `<Toaster>`'s `motion` / `limit`,
 * migrating any active entries if the default manager was already instantiated pre-mount.
 */
export function configureDefaultToastManager(options: {
  motion?: ToastMotion | null;
  limit?: number;
}): NeobrutalismToastManager {
  if (!defaultToastManagerRecord) {
    return ensureDefaultToastManagerRecord({
      motion: options.motion ?? undefined,
      limit: options.limit,
    }).manager;
  }
  defaultToastManagerRecord.configure(options);
  return defaultToastManagerRecord.manager;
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
