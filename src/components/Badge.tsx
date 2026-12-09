import {
  split,
  Text,
  View,
  type AccessibilityRole,
  type ComponentHostProps,
  type Edges,
  type JSX,
  type ViewStyle,
} from "nsh";
import {
  Button as BaseButton,
  Link as BaseLink,
  type LinkOpenWith,
} from "nsh/base";
import { cn } from "../cn";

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

// Scope transitions away from `background-color` so palette switches snap immediately.
const SCOPED_TRANSITION_STYLE: ViewStyle = {
  transitionProperty: "transform, box-shadow",
  transitionDuration: 150,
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

function normalizeBadgeChildren(children: JSX.Element): JSX.Element {
  if (typeof children === "string" || typeof children === "number") {
    return <Text>{String(children)}</Text>;
  }
  if (Array.isArray(children)) {
    return children.map(normalizeBadgeChildren);
  }
  if (typeof children === "function") {
    const fn = children as () => JSX.Element;
    return () => normalizeBadgeChildren(fn());
  }
  return children;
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
    "style",
    "children",
  ]);

  const interactiveStyle =
    own.style !== undefined
      ? [SCOPED_TRANSITION_STYLE, own.style]
      : SCOPED_TRANSITION_STYLE;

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
        style={interactiveStyle}
        class={badgeVariants({
          variant: own.variant,
          interactive: true,
          class: own.class,
        })}
      >
        {normalizeBadgeChildren(own.children)}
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
        style={interactiveStyle}
        class={badgeVariants({
          variant: own.variant,
          interactive: true,
          class: own.class,
        })}
      >
        {normalizeBadgeChildren(own.children)}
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
      style={own.style}
      class={badgeVariants({
        variant: own.variant,
        interactive: false,
        class: own.class,
      })}
    >
      {normalizeBadgeChildren(own.children)}
    </View>
  );
}
