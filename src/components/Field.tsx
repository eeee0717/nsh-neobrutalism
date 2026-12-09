import {
  cleanup,
  context,
  effect,
  signal,
  split,
  Text,
  View,
  windowSize,
  type JSX,
  type TextProps,
  type ViewProps,
  type ViewRef,
} from "nsh";
import { cn } from "../cn";
import { wrapPrimitiveTextChildren } from "../internal/children";
import { FieldControlContext } from "../internal/field";
import { Label, type LabelProps } from "./Label";

const DEFAULT_RESPONSIVE_BREAKPOINT = 640;

export type FieldOrientation = "vertical" | "horizontal" | "responsive";
export type FieldLegendVariant = "legend" | "label";

export interface FieldErrorEntry {
  message?: string;
}

export interface FieldVariantsOptions {
  orientation?: FieldOrientation;
  invalid?: boolean;
  class?: string;
}

export interface FieldSetProps extends ViewProps {}

export interface FieldLegendProps extends TextProps {
  /** Typography scale for the fieldset legend (`"legend"` default or compact `"label"`). */
  variant?: FieldLegendVariant;
}

export interface FieldGroupProps extends ViewProps {}

export interface FieldProps extends ViewProps {
  /** Layout direction (`"vertical"`, `"horizontal"`, or `windowSize()`-driven `"responsive"`). */
  orientation?: FieldOrientation;
  /** Marks the field invalid and propagates invalid styling via context. */
  invalid?: boolean;
  /** Viewport width threshold in points at which `"responsive"` switches to `"horizontal"` (default `640`). */
  responsiveBreakpoint?: number;
}

export interface FieldContentProps extends ViewProps {}

export interface FieldLabelProps extends LabelProps {
  /** Overrides invalid context styling on the label. */
  invalid?: boolean;
}

export interface FieldTitleProps extends TextProps {
  /** Overrides invalid context styling on the title. */
  invalid?: boolean;
}

export interface FieldDescriptionProps extends TextProps {}

export interface FieldErrorProps extends ViewProps {
  /** Validation error entries; duplicate or empty messages are suppressed. */
  errors?: Array<FieldErrorEntry | string | undefined>;
}

export interface FieldSeparatorProps extends ViewProps {}

interface FieldContextValue {
  orientation: () => "vertical" | "horizontal";
  invalid: () => boolean;
  describedBy: () => ViewRef | null;
  setDescriptionRef: (node: ViewRef | undefined) => void;
  setErrorRef: (node: ViewRef | undefined) => void;
}

const FieldContext = context<FieldContextValue>({
  orientation: () => "vertical",
  invalid: () => false,
  describedBy: () => null,
  setDescriptionRef: () => {},
  setErrorRef: () => {},
});

const FIELD_BASE_CLASSES = "group flex w-full";

const FIELD_ORIENTATION_CLASSES: Record<FieldOrientation, string> = {
  vertical: "flex-col gap-2",
  horizontal: "flex-row items-center justify-between gap-4",
  responsive: "flex-col gap-2",
};

const FIELD_LEGEND_VARIANT_CLASSES: Record<FieldLegendVariant, string> = {
  legend: "text-base font-bold leading-snug text-foreground",
  label: "text-sm font-bold leading-snug text-foreground",
};

const FIELD_ERROR_TEXT_CLASSES = "text-xs font-bold leading-snug text-destructive";

/** Compute Neobrutalism `Field` Tailwind classes for orientation and invalid state. */
export function fieldVariants(options?: FieldVariantsOptions): string {
  const orientation = options?.orientation ?? "vertical";
  return cn(
    FIELD_BASE_CLASSES,
    FIELD_ORIENTATION_CLASSES[orientation],
    options?.invalid && "text-destructive",
    options?.class,
  );
}

function resolveRenderableChildren(children: JSX.Element): JSX.Element | null {
  if (typeof children === "function") {
    return resolveRenderableChildren((children as () => JSX.Element)());
  }
  if (
    children === undefined ||
    children === null ||
    children === false ||
    children === ""
  ) {
    return null;
  }
  if (Array.isArray(children)) {
    const filtered = children
      .map((item) => resolveRenderableChildren(item))
      .filter((item): item is Exclude<JSX.Element, null | undefined | false> => item !== null);
    return filtered.length > 0 ? filtered : null;
  }
  return children;
}

function collectErrorMessages(
  errors: Array<FieldErrorEntry | string | undefined> | undefined,
): string[] {
  if (!errors || errors.length === 0) {
    return [];
  }
  const seen = new Set<string>();
  const messages: string[] = [];
  for (const entry of errors) {
    const raw = typeof entry === "string" ? entry : entry?.message;
    const trimmed = raw?.trim();
    if (trimmed && !seen.has(trimmed)) {
      seen.add(trimmed);
      messages.push(trimmed);
    }
  }
  return messages;
}

/** Semantic fieldset group container (`role="group"`) for related fields and legends. */
export function FieldSet(props: FieldSetProps) {
  const [own, rest] = split(props, ["role", "class", "children"]);

  return (
    <View
      role={own.role ?? "group"}
      {...rest}
      class={cn("flex w-full flex-col gap-6", own.class)}
    >
      {own.children}
    </View>
  );
}

/** Heading legend for a `FieldSet` supporting `"legend"` and compact `"label"` variants. */
export function FieldLegend(props: FieldLegendProps) {
  const [own, rest] = split(props, ["variant", "class", "children"]);
  const variant = () => own.variant ?? "legend";

  return (
    <Text
      {...rest}
      class={cn(FIELD_LEGEND_VARIANT_CLASSES[variant()], own.class)}
    >
      {own.children}
    </Text>
  );
}

/** Vertical stack container providing consistent spacing across multiple `Field` rows. */
export function FieldGroup(props: FieldGroupProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <View
      {...rest}
      class={cn("flex w-full flex-col gap-6", own.class)}
    >
      {own.children}
    </View>
  );
}

/**
 * Form field container managing `vertical`, `horizontal`, and `windowSize()`-driven `responsive`
 * orientation, `invalid` context propagation, and `accessibilityDescribedBy` wiring.
 */
export function Field(props: FieldProps) {
  const [own, rest] = split(props, [
    "orientation",
    "invalid",
    "responsiveBreakpoint",
    "role",
    "accessibilityState",
    "accessibilityDescribedBy",
    "class",
    "children",
  ]);

  const descriptionRef = signal<ViewRef | undefined>(undefined);
  const errorRef = signal<ViewRef | undefined>(undefined);

  const resolvedOrientation = (): "vertical" | "horizontal" => {
    const mode = own.orientation ?? "vertical";
    if (mode === "responsive") {
      const breakpoint = own.responsiveBreakpoint ?? DEFAULT_RESPONSIVE_BREAKPOINT;
      return windowSize().width >= breakpoint ? "horizontal" : "vertical";
    }
    return mode;
  };

  const isInvalid = (): boolean => Boolean(own.invalid);
  const describedBy = (): ViewRef | null =>
    errorRef() ?? descriptionRef() ?? null;
  const controlDescribedBy = (): ViewRef | null =>
    own.accessibilityDescribedBy !== undefined
      ? own.accessibilityDescribedBy
      : describedBy();

  return (
    <FieldContext.Provider
      value={{
        orientation: resolvedOrientation,
        invalid: isInvalid,
        describedBy,
        setDescriptionRef: (node) => descriptionRef.set(node),
        setErrorRef: (node) => errorRef.set(node),
      }}
    >
      <FieldControlContext.Provider
        value={{
          invalid: () => own.invalid,
          describedBy: controlDescribedBy,
        }}
      >
        <View
          role={own.role ?? "group"}
          {...rest}
          accessibilityState={
            own.invalid !== undefined
              ? { invalid: own.invalid, ...own.accessibilityState }
              : own.accessibilityState
          }
          accessibilityDescribedBy={controlDescribedBy()}
          class={fieldVariants({
            orientation: resolvedOrientation(),
            invalid: isInvalid(),
            class: own.class,
          })}
        >
          {own.children}
        </View>
      </FieldControlContext.Provider>
    </FieldContext.Provider>
  );
}

/** Flexible column container grouping labels, controls, descriptions, and errors inside `Field`. */
export function FieldContent(props: FieldContentProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <View
      {...rest}
      class={cn("flex flex-1 flex-col gap-1.5 leading-snug", own.class)}
    >
      {own.children}
    </View>
  );
}

/** Field label wrapping `Label` with `Field` invalid styling and horizontal layout awareness. */
export function FieldLabel(props: FieldLabelProps) {
  const [own, rest] = split(props, ["invalid", "class", "children"]);
  const ctx = FieldContext();
  const isInvalid = () => own.invalid ?? ctx.invalid();

  return (
    <Label
      {...rest}
      class={cn(
        "leading-snug",
        ctx.orientation() === "horizontal" && "shrink-0",
        isInvalid() && "text-destructive",
        own.class,
      )}
    >
      {own.children}
    </Label>
  );
}

/** Non-label field title inside `FieldContent` inheriting `Field` invalid styling. */
export function FieldTitle(props: FieldTitleProps) {
  const [own, rest] = split(props, ["invalid", "class", "children"]);
  const ctx = FieldContext();
  const isInvalid = () => own.invalid ?? ctx.invalid();

  return (
    <Text
      {...rest}
      class={cn(
        "text-sm font-bold leading-snug text-foreground",
        isInvalid() && "text-destructive",
        own.class,
      )}
    >
      {own.children}
    </Text>
  );
}

/** Helper description text inside `Field` that registers itself for `accessibilityDescribedBy`. */
export function FieldDescription(props: FieldDescriptionProps) {
  const [own, rest] = split(props, ["ref", "class", "children"]);
  const ctx = FieldContext();

  cleanup(() => {
    ctx.setDescriptionRef(undefined);
  });

  return (
    <Text
      {...rest}
      ref={(node: ViewRef) => {
        ctx.setDescriptionRef(node);
        if (typeof own.ref === "function") {
          own.ref(node);
        }
      }}
      class={cn(
        "text-sm font-medium leading-normal text-foreground opacity-80",
        own.class,
      )}
    >
      {own.children}
    </Text>
  );
}

/**
 * Accessible error alert (`role="alert"`) rendering deduplicated `errors` messages or `children`.
 * Renders nothing and clears `accessibilityDescribedBy` registration when empty.
 */
export function FieldError(props: FieldErrorProps): JSX.Element {
  const [own, rest] = split(props, ["errors", "ref", "class", "children"]);
  const ctx = FieldContext();

  const resolvedChildren = () => resolveRenderableChildren(own.children);
  const messages = () => collectErrorMessages(own.errors);
  const hasContent = () =>
    resolvedChildren() !== null || messages().length > 0;

  cleanup(() => {
    ctx.setErrorRef(undefined);
  });

  effect(() => {
    if (!hasContent()) {
      ctx.setErrorRef(undefined);
    }
  });

  return () => {
    const customChildren = resolvedChildren();
    const errorMessages = messages();

    if (customChildren === null && errorMessages.length === 0) {
      return null;
    }

    return (
      <View
        role="alert"
        accessibilityLiveRegion="polite"
        {...rest}
        ref={(node: ViewRef) => {
          ctx.setErrorRef(node);
          if (typeof own.ref === "function") {
            own.ref(node);
          }
        }}
        class={cn("flex flex-col gap-1", own.class)}
      >
        {customChildren !== null ? (
          wrapPrimitiveTextChildren(customChildren, FIELD_ERROR_TEXT_CLASSES)
        ) : errorMessages.length === 1 ? (
          <Text class={FIELD_ERROR_TEXT_CLASSES}>{errorMessages[0]}</Text>
        ) : (
          errorMessages.map((message) => (
            <Text class={FIELD_ERROR_TEXT_CLASSES}>{`• ${message}`}</Text>
          ))
        )}
      </View>
    );
  };
}

/** Horizontal `2px` border divider for `FieldGroup` with optional centered label content. */
export function FieldSeparator(props: FieldSeparatorProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <View
      {...rest}
      class={cn("relative flex w-full flex-row items-center gap-3 py-1", own.class)}
    >
      <View class="h-0.5 flex-1 bg-border" />
      {() => {
        const label = resolveRenderableChildren(own.children);
        if (label === null) {
          return null;
        }
        return [
          wrapPrimitiveTextChildren(
            label,
            "px-2 text-xs font-bold tracking-wide text-foreground opacity-80",
          ),
          <View class="h-0.5 flex-1 bg-border" />,
        ];
      }}
    </View>
  );
}
