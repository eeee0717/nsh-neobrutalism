import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { SheetDetent, ToastMotion } from "nsh/base";
import { extractPlainText } from "./text";

export const POPUP_END_STYLE: ViewStyle = { opacity: 0, transform: [{ scale: 0.95 }] };

export function popupStartStyle(side?: string): ViewStyle {
  const offset = side === "left" ? { translateX: 8 }
    : side === "right" ? { translateX: -8 }
    : side === "top" ? { translateY: 8 }
    : side === "bottom" ? { translateY: -8 }
    : { translateY: 0 };
  return { opacity: 0, transform: [offset, { scale: 0.95 }] };
}

/**
 * Scoped `150ms` displacement/shadow transition for pressable Neobrutalist controls.
 * Keeps `background-color` out of `transitionProperty` so live Palette switches snap immediately.
 */
export const PRESS_TRANSITION_STYLE: ViewStyle = {
  transitionProperty: "transform, box-shadow",
  transitionDuration: 150,
  transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
};

/**
 * Resets hard shadow and hover/active displacement for buttons inside flush
 * composite containers (`ButtonGroup`, `InputGroup`, joined `ToggleGroup`).
 */
export const DISPLACEMENT_RESET_CLASSES =
  "shadow-none hover:translate-x-0 hover:translate-y-0 hover:shadow-none active:translate-x-0 active:translate-y-0 active:shadow-none";

/** Merge a base style prop underneath an optional consumer override so later styles win. */
export function mergeStyleProps<T>(
  base: StyleProp<T>,
  override: StyleProp<T> | undefined,
): StyleProp<T> {
  if (base === undefined) return override;
  if (override === undefined) return base;
  return [base, override];
}

export function detentHeight(detent: SheetDetent, screen: number, room: number): number {
  const safeRoom = Number.isFinite(room) && room > 0 ? room : 0;
  const safeScreen = Number.isFinite(screen) && screen > 0 ? screen : safeRoom;
  if (detent === "large") return safeRoom;
  if (detent === "medium") return Math.min(safeRoom, safeScreen / 2);
  const raw = "height" in detent ? detent.height : safeRoom * detent.fraction;
  const requested = Number.isFinite(raw) ? raw : 0;
  return Math.min(safeRoom, Math.max(0, requested));
}

export function sameDetent(left: SheetDetent, right: SheetDetent | null | undefined): boolean {
  if (left === right) return true;
  if (typeof left !== "object" || !right || typeof right !== "object") return false;
  return "height" in left
    ? "height" in right && left.height === right.height
    : "fraction" in right && left.fraction === right.fraction;
}

export function computeHiddenHeight(params: {
  detents?: readonly SheetDetent[];
  selected?: SheetDetent | null;
  screen: number;
  inset: number;
  measured?: number;
  keyboardHeight: number;
}): number {
  const { detents, selected, screen, inset, measured, keyboardHeight } = params;
  if (!detents?.length || keyboardHeight > 0) return 0;
  const safeInset = Number.isFinite(inset) && inset > 0 ? inset : 0;
  const validMeasured = measured !== undefined && Number.isFinite(measured) && measured >= 0 ? measured : undefined;
  const effectiveScreen = validMeasured !== undefined && detents.includes("large")
    ? validMeasured + safeInset
    : screen;
  const room = Number.isFinite(effectiveScreen) ? Math.max(0, effectiveScreen - safeInset) : 0;
  const heights = detents.map((detent) => detentHeight(detent, effectiveScreen, room));
  const index = detents.findIndex((detent) => sameDetent(detent, selected));
  const visible = index < 0 ? Math.min(...heights) : heights[index];
  const full = validMeasured ?? Math.max(...heights);
  const result = full - visible;
  return Number.isFinite(result) ? Math.max(0, result) : 0;
}

export type PureToastVariant =
  | "default"
  | "success"
  | "info"
  | "warning"
  | "error"
  | "loading";

export interface PureToastActionConfig {
  label: string;
  onPress: () => void;
  dismissOnPress?: boolean;
  testID?: string;
}

export interface PureToastData {
  id: string;
  variant: PureToastVariant;
  title?: JSX.Element;
  description?: JSX.Element;
  timeout?: number | null;
  action?: PureToastActionConfig;
  dismissible?: boolean;
  icon?: JSX.Element;
  accessibilityLabel?: string;
  testID?: string;
  class?: string;
  onDismiss?: () => void;
}

export type PureToastInput =
  | string
  | (Omit<Partial<PureToastData>, "variant"> & {
      variant?: PureToastVariant;
    });

export const DEFAULT_TOAST_TIMEOUT = 4000;
export const DEFAULT_TOAST_LIMIT = 3;

let toastIdCounter = 0;

function nextToastId(): string {
  toastIdCounter += 1;
  return `nsh-toast-${toastIdCounter}`;
}

export function toBaseTimeout(timeout: number | null | undefined): number | null {
  if (timeout === null || timeout === undefined || timeout === Infinity) {
    return null;
  }
  if (typeof timeout !== "number") {
    return null;
  }
  if (Number.isNaN(timeout)) {
    return DEFAULT_TOAST_TIMEOUT;
  }
  return timeout <= 0 ? 0 : timeout;
}

export function motionsEqual(a: ToastMotion | null | undefined, b: ToastMotion | null | undefined): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  return (
    (a.duration ?? null) === (b.duration ?? null) &&
    (a.exitDuration ?? null) === (b.exitDuration ?? null) &&
    (a.collapsedPeek ?? null) === (b.collapsedPeek ?? null) &&
    (a.expandedGap ?? null) === (b.expandedGap ?? null) &&
    (a.collapsedScaleStep ?? null) === (b.collapsedScaleStep ?? null) &&
    (a.collapsedVisible ?? null) === (b.collapsedVisible ?? null)
  );
}

export function normalizeToastInput(
  input: PureToastInput,
  forcedVariant: PureToastVariant | undefined,
  defaultTimeout: number | null,
  forcedId?: string,
): PureToastData {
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
export function synthesizeAccessibilityLabel(data: PureToastData): string | undefined {
  if (data.accessibilityLabel !== undefined) {
    return data.accessibilityLabel;
  }
  const parts = [
    extractPlainText(data.title),
    extractPlainText(data.description),
  ].filter((part): part is string => part !== undefined);
  return parts.length > 0 ? parts.join(". ") : undefined;
}

export function resolveDescribedBy<T>(
  errorRef: T | undefined,
  descriptionRef: T | undefined,
): T | null {
  return errorRef ?? descriptionRef ?? null;
}

export function resolveFieldControlValues<T>(
  explicitInvalid: boolean | undefined,
  explicitDescribedBy: T | null | undefined,
  ctxInvalid: boolean | undefined,
  ctxDescribedBy: T | null | undefined,
): {
  invalid: boolean | undefined;
  describedBy: T | null | undefined;
} {
  return {
    invalid: explicitInvalid !== undefined ? explicitInvalid : ctxInvalid,
    describedBy: explicitDescribedBy !== undefined ? explicitDescribedBy : ctxDescribedBy,
  };
}

export function mergeHandlers<Args extends unknown[]>(
  first?: (...args: Args) => void,
  second?: (...args: Args) => void,
): ((...args: Args) => void) | undefined {
  if (first === undefined) return second;
  if (second === undefined) return first;
  return (...args: Args) => {
    first(...args);
    second(...args);
  };
}
