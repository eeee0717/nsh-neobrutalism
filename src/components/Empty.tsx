import { split, Text, View, type TextProps, type ViewProps } from "nsh";
import { cn } from "../cn";

export type EmptyMediaVariant = "default" | "icon";

export interface EmptyProps extends ViewProps {}
export interface EmptyHeaderProps extends ViewProps {}
export interface EmptyMediaProps extends ViewProps {
  variant?: EmptyMediaVariant;
}
export interface EmptyTitleProps extends TextProps {}
export interface EmptyDescriptionProps extends TextProps {}
export interface EmptyContentProps extends ViewProps {}

const MEDIA_BASE_CLASSES = "flex shrink-0 items-center justify-center mb-2";

const MEDIA_VARIANT_CLASSES: Record<EmptyMediaVariant, string> = {
  default: "bg-transparent",
  icon: "size-10 rounded-(--radius) border-2 border-border bg-primary text-primary-foreground shadow-[4px_4px_0_0_var(--border)]",
};

/** Compute Neobrutalism `EmptyMedia` Tailwind classes for a given variant. */
export function emptyMediaVariants(options?: {
  variant?: EmptyMediaVariant;
  class?: string;
}): string {
  const variant = options?.variant ?? "default";
  return cn(MEDIA_BASE_CLASSES, MEDIA_VARIANT_CLASSES[variant], options?.class);
}

/** Centered dashed-border Neobrutalist empty-state container. */
export function Empty(props: EmptyProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <View
      {...rest}
      class={cn(
        "flex w-full min-w-0 flex-col items-center justify-center gap-6 rounded-(--radius) border-2 border-dashed border-border bg-secondary p-8 text-foreground",
        own.class,
      )}
    >
      {own.children}
    </View>
  );
}

/** Header stack inside `Empty` holding media, title, and description. */
export function EmptyHeader(props: EmptyHeaderProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <View
      {...rest}
      class={cn("flex w-full max-w-sm flex-col items-center gap-2", own.class)}
    >
      {own.children}
    </View>
  );
}

/** Media slot inside `EmptyHeader` supporting `default` and framed `icon` variants. */
export function EmptyMedia(props: EmptyMediaProps) {
  const [own, rest] = split(props, ["variant", "class", "children"]);

  return (
    <View
      {...rest}
      class={emptyMediaVariants({
        variant: own.variant,
        class: own.class,
      })}
    >
      {own.children}
    </View>
  );
}

/** Bold centered heading inside `EmptyHeader`. */
export function EmptyTitle(props: EmptyTitleProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <Text
      {...rest}
      class={cn("text-lg font-bold tracking-tight text-center text-foreground", own.class)}
    >
      {own.children}
    </Text>
  );
}

/** Supporting description copy inside `EmptyHeader`. */
export function EmptyDescription(props: EmptyDescriptionProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <Text
      {...rest}
      class={cn("text-sm font-medium text-center text-foreground", own.class)}
    >
      {own.children}
    </Text>
  );
}

/** Action and supplementary content container inside `Empty`. */
export function EmptyContent(props: EmptyContentProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <View
      {...rest}
      class={cn("flex w-full max-w-sm min-w-0 flex-col items-center gap-4", own.class)}
    >
      {own.children}
    </View>
  );
}
