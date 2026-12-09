import {
  split,
  View,
  type AccessibilityRole,
  type ComponentHostProps,
  type Edges,
  type JSX,
} from "nsh";
import {
  Button as BaseButton,
  Link as BaseLink,
  type LinkOpenWith,
} from "nsh/base";
import { cn } from "../cn";
import { wrapPrimitiveTextChildren } from "../internal/children";

export type BadgeVariant = "default" | "neutral";

export interface BadgeProps
  extends Omit<
    ComponentHostProps,
    "accessibilityLabel" | "accessibilityHint" | "role"
  > {
  variant?: BadgeVariant;
  href?: string | null;
  title?: string | null;
  openWith?: LinkOpenWith;
  current?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string | null;
  accessibilityHint?: string | null;
  role?: AccessibilityRole | null;
  hitSlop?: number | Partial<Edges>;
  onPress?: () => void;
  onOpen?: (event: { href: string }) => void;
  children?: JSX.Element;
}

const BASE_CLASSES =
  "flex flex-row items-center justify-center self-start shrink-0 rounded-(--radius) border-2 border-border px-2.5 py-0.5 text-xs font-medium gap-1";

const INTERACTIVE_CLASSES =
  "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50";

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  default: "bg-primary text-primary-foreground",
  neutral: "bg-secondary text-foreground",
};

/** Compute Neobrutalism badge Tailwind classes for a given variant and interactivity. */
export function badgeVariants(options?: {
  variant?: BadgeVariant;
  interactive?: boolean;
  class?: string;
}): string {
  const variant = options?.variant ?? "default";
  return cn(
    BASE_CLASSES,
    VARIANT_CLASSES[variant],
    options?.interactive ? INTERACTIVE_CLASSES : undefined,
    options?.class,
  );
}

/** Neobrutalist status badge supporting static display and interactive button/link modes. */
export function Badge(props: BadgeProps) {
  const [own, rest] = split(props, [
    "variant",
    "href",
    "title",
    "openWith",
    "current",
    "disabled",
    "accessibilityLabel",
    "accessibilityHint",
    "role",
    "hitSlop",
    "onPress",
    "onOpen",
    "class",
    "children",
  ]);

  if (own.href !== undefined && own.href !== null) {
    return (
      <BaseLink
        {...rest}
        href={own.href}
        title={own.title}
        openWith={own.openWith}
        current={own.current}
        disabled={own.disabled}
        accessibilityLabel={own.accessibilityLabel}
        accessibilityHint={own.accessibilityHint}
        role={own.role ?? undefined}
        hitSlop={own.hitSlop}
        onOpen={own.onOpen}
        onPress={own.onPress}
        class={badgeVariants({
          variant: own.variant,
          interactive: true,
          class: own.class,
        })}
      >
        {wrapPrimitiveTextChildren(own.children, "")}
      </BaseLink>
    );
  }

  if (own.onPress !== undefined) {
    return (
      <BaseButton
        {...rest}
        disabled={own.disabled}
        accessibilityLabel={own.accessibilityLabel}
        accessibilityHint={own.accessibilityHint}
        role={own.role}
        hitSlop={own.hitSlop}
        onPress={own.onPress}
        class={badgeVariants({
          variant: own.variant,
          interactive: true,
          class: own.class,
        })}
      >
        {wrapPrimitiveTextChildren(own.children, "")}
      </BaseButton>
    );
  }

  return (
    <View
      {...rest}
      disabled={own.disabled}
      accessibilityLabel={own.accessibilityLabel ?? undefined}
      accessibilityHint={own.accessibilityHint ?? undefined}
      role={own.role ?? undefined}
      class={badgeVariants({
        variant: own.variant,
        interactive: false,
        class: own.class,
      })}
    >
      {wrapPrimitiveTextChildren(own.children, "")}
    </View>
  );
}
