import {
  context,
  signal,
  split,
  Text,
  View,
  type AccessibilityRole,
  type ComponentHostProps,
  type Edges,
  type JSX,
  type TextProps,
  type ViewProps,
} from "nsh";
import { Button as BaseButton } from "nsh/base";
import { cn } from "../cn";
import { wrapPrimitiveTextChildren } from "../internal/children";
import { mergeStyleProps, useSelectionFill } from "../internal/style";

export type ItemVariant = "default" | "outline" | "muted";
export type ItemSize = "default" | "sm" | "xs";
export type ItemMediaVariant = "default" | "icon" | "image";

export interface ItemVariantsOptions {
  variant?: ItemVariant;
  size?: ItemSize;
  interactive?: boolean;
  class?: string;
}

export interface ItemMediaVariantsOptions {
  variant?: ItemMediaVariant;
  size?: ItemSize;
  class?: string;
}

export interface ItemGroupProps extends ViewProps {}

export interface ItemProps
  extends Omit<
    ComponentHostProps,
    "accessibilityLabel" | "accessibilityHint" | "role"
  > {
  /** Visual surface style (`"default"`, `"outline"`, or `"muted"`). */
  variant?: ItemVariant;
  /** Spacing & media scale propagated via `context()` (`"default"`, `"sm"`, or `"xs"`). */
  size?: ItemSize;
  /** Disables interaction when `onPress` is provided and dims the item. */
  disabled?: boolean;
  /** Accessible label for assistive technologies. */
  accessibilityLabel?: string | null;
  /** Accessible hint describing the item action. */
  accessibilityHint?: string | null;
  /** Accessibility role override (defaults to `"button"` when `onPress` is provided). */
  role?: AccessibilityRole | null;
  /** Expands touch/pointer hit region when interactive. */
  hitSlop?: number | Partial<Edges>;
  /** Optional press handler; enables button semantics, keyboard focus, and scoped press feedback. */
  onPress?: () => void;
  /** Item slots (`ItemMedia`, `ItemContent`, `ItemActions`, `ItemHeader`, `ItemFooter`). */
  children?: JSX.Element;
}

export interface ItemMediaProps extends ViewProps {
  /** Media container treatment (`"default"`, `"icon"`, or `"image"`). */
  variant?: ItemMediaVariant;
  /** Explicit size override (defaults to parent `Item`'s `size` via `context()`). */
  size?: ItemSize;
}

export interface ItemContentProps extends ViewProps {}
export interface ItemTitleProps extends TextProps {}
export interface ItemDescriptionProps extends TextProps {}
export interface ItemActionsProps extends ViewProps {}
export interface ItemHeaderProps extends ViewProps {}
export interface ItemFooterProps extends ViewProps {}
export interface ItemSeparatorProps extends ViewProps {}

const ItemSizeContext = context<() => ItemSize>(() => "default");

const ITEM_BASE_CLASSES =
  "flex flex-row flex-wrap items-center w-full rounded-(--radius) border-2 text-foreground";

const ITEM_VARIANT_CLASSES: Record<ItemVariant, string> = {
  default: "border-border bg-background",
  outline: "border-border bg-secondary",
  muted: "border-border bg-background",
};

const ITEM_SIZE_CLASSES: Record<ItemSize, string> = {
  default: "p-4 gap-3.5",
  sm: "py-3 px-4 gap-2.5",
  xs: "py-2.5 px-3 gap-2",
};

const ITEM_INTERACTIVE_BASE_CLASSES =
  "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50";

const ITEM_INTERACTIVE_VARIANT_CLASSES: Record<ItemVariant, string> = {
  default: "hover:bg-primary active:bg-primary",
  outline: "hover:bg-primary active:bg-primary",
  muted: "hover:bg-primary active:bg-primary",
};

/** Compute Neobrutalism `Item` Tailwind classes for a given variant, size, and interactivity. */
export function itemVariants(options?: ItemVariantsOptions): string {
  const variant = options?.variant ?? "default";
  const size = options?.size ?? "default";
  const interactive = options?.interactive ?? false;
  return cn(
    ITEM_BASE_CLASSES,
    ITEM_VARIANT_CLASSES[variant],
    ITEM_SIZE_CLASSES[size],
    interactive ? ITEM_INTERACTIVE_BASE_CLASSES : undefined,
    interactive ? ITEM_INTERACTIVE_VARIANT_CLASSES[variant] : undefined,
    options?.class,
  );
}

const ITEM_MEDIA_BASE_CLASSES = "flex shrink-0 items-center justify-center";

const ITEM_MEDIA_VARIANT_CLASSES: Record<ItemMediaVariant, string> = {
  default: "bg-transparent",
  icon: "text-foreground",
  image: "overflow-hidden rounded-(--radius) border-2 border-border bg-secondary",
};

const ITEM_MEDIA_SIZE_CLASSES: Record<ItemSize, Record<ItemMediaVariant, string>> = {
  default: {
    default: "",
    icon: "size-5",
    image: "size-10",
  },
  sm: {
    default: "",
    icon: "size-5",
    image: "size-9",
  },
  xs: {
    default: "",
    icon: "size-5",
    image: "size-8",
  },
};

/** Compute Neobrutalism `ItemMedia` Tailwind classes for a given variant and size. */
export function itemMediaVariants(options?: ItemMediaVariantsOptions): string {
  const variant = options?.variant ?? "default";
  const size = options?.size ?? "default";
  return cn(
    ITEM_MEDIA_BASE_CLASSES,
    ITEM_MEDIA_VARIANT_CLASSES[variant],
    ITEM_MEDIA_SIZE_CLASSES[size][variant],
    options?.class,
  );
}

/** Vertical list container grouping `Item` rows and `ItemSeparator` dividers. */
export function ItemGroup(props: ItemGroupProps) {
  const [own, rest] = split(props, ["role", "class", "children"]);

  return (
    <View
      {...rest}
      role={own.role ?? "list"}
      class={cn("flex w-full min-w-0 flex-col gap-3", own.class)}
    >
      {own.children}
    </View>
  );
}

/**
 * Neobrutalist structured item row supporting `default`/`outline`/`muted` variants,
 * `default`/`sm`/`xs` sizes propagated via `context()`, and optional pressable interaction.
 */
export function Item(props: ItemProps) {
  const [own, rest] = split(props, [
    "variant",
    "size",
    "disabled",
    "accessibilityLabel",
    "accessibilityHint",
    "role",
    "hitSlop",
    "onPress",
    "style",
    "class",
    "children",
  ]);
  const size = (): ItemSize => own.size ?? "default";
  const interactive = own.onPress !== undefined;
  const hovered = signal(false);
  const fill = useSelectionFill(
    () => hovered() && !own.disabled,
    () => interactive && !own.class?.includes("bg-"),
    (own.variant ?? "default") === "outline" ? "secondary" : "background",
  );

  return (
    <ItemSizeContext.Provider value={size}>
      {interactive ? (
        <BaseButton
          {...rest}
          disabled={own.disabled}
          accessibilityLabel={own.accessibilityLabel}
          accessibilityHint={own.accessibilityHint}
          role={own.role}
          hitSlop={own.hitSlop}
          onPress={own.onPress}
          style={mergeStyleProps(fill(), own.style)}
          onMouseEnter={(event) => {
            hovered.set(true);
            rest.onMouseEnter?.(event);
          }}
          onMouseLeave={(event) => {
            hovered.set(false);
            rest.onMouseLeave?.(event);
          }}
          class={itemVariants({
            variant: own.variant,
            size: size(),
            interactive: true,
            class: own.class,
          })}
        >
          {own.children}
        </BaseButton>
      ) : (
        <View
          {...rest}
          disabled={own.disabled}
          accessibilityLabel={own.accessibilityLabel ?? undefined}
          accessibilityHint={own.accessibilityHint ?? undefined}
          role={own.role ?? undefined}
          style={own.style}
          class={itemVariants({
            variant: own.variant,
            size: size(),
            interactive: false,
            class: own.class,
          })}
        >
          {own.children}
        </View>
      )}
    </ItemSizeContext.Provider>
  );
}

/** Leading media container inside `Item` scaling with `Item`'s `size` context. */
export function ItemMedia(props: ItemMediaProps) {
  const [own, rest] = split(props, ["variant", "size", "class", "children"]);
  const contextSize = ItemSizeContext();

  return (
    <View
      {...rest}
      class={itemMediaVariants({
        variant: own.variant,
        size: own.size ?? contextSize(),
        class: own.class,
      })}
    >
      {own.children}
    </View>
  );
}

/** Flexible main content column inside `Item` holding `ItemTitle` and `ItemDescription`. */
export function ItemContent(props: ItemContentProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const size = ItemSizeContext();

  return (
    <View
      {...rest}
      class={cn(
        "flex flex-1 min-w-0 flex-col",
        size() === "xs" ? "gap-0.5" : "gap-1",
        own.class,
      )}
    >
      {own.children}
    </View>
  );
}

/** Bold title text inside `ItemContent`, scaling typography with `Item`'s `size`. */
export function ItemTitle(props: ItemTitleProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const size = ItemSizeContext();

  return (
    <Text
      {...rest}
      class={cn(
        "text-sm font-medium leading-snug text-foreground",
        size() === "xs" ? "text-xs" : "text-sm",
        own.class,
      )}
    >
      {own.children}
    </Text>
  );
}

/** Secondary description copy inside `ItemContent`, scaling with `Item`'s `size`. */
export function ItemDescription(props: ItemDescriptionProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const size = ItemSizeContext();

  return (
    <Text
      {...rest}
      class={cn(
        "text-sm font-medium leading-normal text-foreground",
        size() === "xs" ? "text-xs" : "text-sm",
        own.class,
      )}
    >
      {own.children}
    </Text>
  );
}

/** Trailing action slot inside `Item` aligned horizontally with `ItemContent`. */
export function ItemActions(props: ItemActionsProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const size = ItemSizeContext();

  return (
    <View
      {...rest}
      class={cn(
        "flex flex-row items-center shrink-0",
        size() === "xs" ? "gap-1.5" : "gap-2",
        own.class,
      )}
    >
      {own.children}
    </View>
  );
}

/** Full-width header strip rendered above the main `Item` row. */
export function ItemHeader(props: ItemHeaderProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const size = ItemSizeContext();

  return (
    <View
      {...rest}
      class={cn(
        "flex basis-full w-full flex-row items-center justify-between",
        size() === "xs" ? "gap-1.5" : "gap-2",
        own.class,
      )}
    >
      {wrapPrimitiveTextChildren(own.children, "text-xs font-semibold text-foreground")}
    </View>
  );
}

/** Full-width footer strip rendered below the main `Item` row. */
export function ItemFooter(props: ItemFooterProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const size = ItemSizeContext();

  return (
    <View
      {...rest}
      class={cn(
        "flex basis-full w-full flex-row items-center justify-between",
        size() === "xs" ? "gap-1.5" : "gap-2",
        own.class,
      )}
    >
      {wrapPrimitiveTextChildren(own.children, "text-xs font-medium text-foreground")}
    </View>
  );
}

/** Crisp `2px` horizontal rule separating `Item` entries inside an `ItemGroup`. */
export function ItemSeparator(props: ItemSeparatorProps) {
  const [own, rest] = split(props, ["role", "class"]);

  return (
    <View
      {...rest}
      role={own.role ?? "none"}
      class={cn("h-0.5 w-full bg-border", own.class)}
    />
  );
}
