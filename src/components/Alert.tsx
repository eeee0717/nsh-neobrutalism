import { split, Text, View, type JSX, type TextProps, type ViewProps } from "nsh";
import { cn } from "../cn";

export type AlertVariant = "default" | "destructive";

export interface AlertProps extends ViewProps {
  variant?: AlertVariant;
  icon?: JSX.Element;
}

export interface AlertTitleProps extends TextProps {}
export interface AlertDescriptionProps extends TextProps {}

const BASE_CLASSES =
  "w-full rounded-(--radius) border-2 border-border p-4 shadow-[4px_4px_0_0_var(--border)] flex flex-row items-start gap-3";

const VARIANT_CLASSES: Record<AlertVariant, string> = {
  default: "bg-primary text-primary-foreground",
  // NSH default-theme.json defines `destructive` and `foreground` (not `destructive-foreground`).
  destructive: "bg-destructive text-foreground",
};

/** Compute Neobrutalism alert Tailwind classes for a given variant. */
export function alertVariants(options?: {
  variant?: AlertVariant;
  class?: string;
}): string {
  const variant = options?.variant ?? "default";
  return cn(BASE_CLASSES, VARIANT_CLASSES[variant], options?.class);
}

/** Neobrutalist alert banner with `role="alert"` and optional leading Content Icon slot. */
export function Alert(props: AlertProps) {
  const [own, rest] = split(props, ["variant", "icon", "class", "children"]);

  return (
    <View
      role="alert"
      {...rest}
      class={alertVariants({ variant: own.variant, class: own.class })}
    >
      {own.icon !== undefined && own.icon !== null && own.icon !== false ? (
        <View class="shrink-0 pt-0.5">{own.icon}</View>
      ) : null}
      <View class="flex-1 flex flex-col gap-1">{own.children}</View>
    </View>
  );
}

/** Bold title heading inside `Alert`. */
export function AlertTitle(props: AlertTitleProps) {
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

/** Secondary description text inside `Alert`. */
export function AlertDescription(props: AlertDescriptionProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <Text
      {...rest}
      class={cn("text-sm font-medium leading-relaxed", own.class)}
    >
      {own.children}
    </Text>
  );
}
