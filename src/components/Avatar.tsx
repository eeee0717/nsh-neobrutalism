import { context, split, Text, View, type JSX, type ViewProps } from "nsh";
import {
  Avatar as BaseAvatar,
  AvatarGroup as BaseAvatarGroup,
  type AvatarGroupProps as BaseAvatarGroupProps,
  type AvatarProps as BaseAvatarProps,
  type AvatarStatus,
} from "nsh/base";
import { cn } from "../cn";
import { wrapPrimitiveTextChildren } from "../internal/children";

export type AvatarSize = "default" | "sm" | "lg";

export type { AvatarStatus };

export interface AvatarProps extends BaseAvatarProps {
  /** Avatar diameter preset (`"sm"` = 32px, `"default"` = 40px, `"lg"` = 48px). */
  size?: AvatarSize;
}

export interface AvatarBadgeProps extends ViewProps {}

export interface AvatarGroupProps extends BaseAvatarGroupProps {
  /** Shared diameter preset inherited by child `Avatar`s and overflow count (`"sm"` | `"default"` | `"lg"`). */
  size?: AvatarSize;
}

export interface AvatarGroupCountProps extends ViewProps {
  /** Overflow indicator diameter preset (inherits parent `AvatarGroup` `size` when omitted). */
  size?: AvatarSize;
}

const AVATAR_BASE_CLASSES =
  "relative flex shrink-0 rounded-full border-2 border-border bg-secondary";

const AVATAR_SIZE_CLASSES: Record<AvatarSize, string> = {
  sm: "size-8",
  default: "size-10",
  lg: "size-12",
};

const TEXT_SIZE_CLASSES: Record<AvatarSize, string> = {
  sm: "text-xs",
  default: "text-sm",
  lg: "text-base",
};

const DEFAULT_IMAGE_CLASSES = "rounded-full object-cover";

const DEFAULT_FALLBACK_CLASSES =
  "flex items-center justify-center overflow-hidden rounded-full bg-primary text-primary-foreground font-bold";

const BADGE_BASE_CLASSES =
  "absolute bottom-0 end-0 flex items-center justify-center rounded-full border-2 border-border bg-primary text-primary-foreground";

const BADGE_SIZE_CLASSES: Record<AvatarSize, string> = {
  sm: "size-2.5",
  default: "size-3",
  lg: "size-3.5",
};

const GROUP_BASE_CLASSES = "flex flex-row items-center -space-x-2";

const GROUP_COUNT_BASE_CLASSES =
  "relative flex shrink-0 items-center justify-center rounded-full border-2 border-border bg-secondary text-foreground font-bold";

const AvatarSizeContext = context<() => AvatarSize>(() => "default");
const AvatarGroupSizeContext = context<() => AvatarSize | undefined>(
  () => undefined,
);

function resolveChildrenOnce(children: JSX.Element): {
  elements: JSX.Element;
  count: number;
} {
  if (
    children === null ||
    children === undefined ||
    typeof children === "boolean"
  ) {
    return { elements: children, count: 0 };
  }
  if (typeof children === "function") {
    return resolveChildrenOnce((children as () => JSX.Element)());
  }
  if (Array.isArray(children)) {
    let count = 0;
    const elements: JSX.Element[] = [];
    for (const child of children) {
      const resolved = resolveChildrenOnce(child);
      elements.push(resolved.elements);
      count += resolved.count;
    }
    return { elements, count };
  }
  return { elements: children, count: 1 };
}

/** Compute Neobrutalism `Avatar` container Tailwind classes for a given size. */
export function avatarVariants(options?: {
  size?: AvatarSize;
  class?: string;
}): string {
  const size = options?.size ?? "default";
  return cn(AVATAR_BASE_CLASSES, AVATAR_SIZE_CLASSES[size], options?.class);
}

/**
 * Neobrutalist circular avatar wrapping `nsh/base` `Avatar` with 2px border, size presets,
 * native image load/error fallback to uppercase initials or custom JSX, and non-clipping badge overlay support.
 *
 * Note: Per `nsh/base` `Avatar` semantics, `children` (such as `AvatarBadge`) merge into the avatar's single
 * accessible `image` node and must remain non-interactive.
 */
export function Avatar(props: AvatarProps) {
  const [own, rest] = split(props, [
    "size",
    "class",
    "imageClass",
    "fallbackClass",
    "children",
  ]);
  const groupSize = AvatarGroupSizeContext();

  const resolvedSize = (): AvatarSize => own.size ?? groupSize() ?? "default";

  return (
    <AvatarSizeContext.Provider value={resolvedSize}>
      <BaseAvatar
        {...rest}
        class={avatarVariants({ size: resolvedSize(), class: own.class })}
        imageClass={cn(DEFAULT_IMAGE_CLASSES, own.imageClass ?? undefined)}
        fallbackClass={cn(
          DEFAULT_FALLBACK_CLASSES,
          TEXT_SIZE_CLASSES[resolvedSize()],
          own.fallbackClass ?? undefined,
        )}
      >
        {own.children}
      </BaseAvatar>
    </AvatarSizeContext.Provider>
  );
}

/**
 * Proportionally sized status badge overlaid at the bottom-end corner of an `Avatar`.
 *
 * Because `nsh/base` `Avatar` exposes a single accessible `image` node, convey status text on
 * the parent `Avatar`'s `accessibilityLabel` and keep `AvatarBadge` non-interactive.
 */
export function AvatarBadge(props: AvatarBadgeProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const size = AvatarSizeContext();

  return (
    <View
      {...rest}
      class={cn(BADGE_BASE_CLASSES, BADGE_SIZE_CLASSES[size()], own.class)}
    >
      {own.children}
    </View>
  );
}

/**
 * Overflow count pill (`+N`) styled to match Neobrutalism circular avatars inside or alongside `AvatarGroup`.
 */
export function AvatarGroupCount(props: AvatarGroupCountProps) {
  const [own, rest] = split(props, ["size", "class", "children"]);
  const groupSize = AvatarGroupSizeContext();

  const resolvedSize = (): AvatarSize => own.size ?? groupSize() ?? "default";

  return (
    <View
      {...rest}
      class={cn(
        GROUP_COUNT_BASE_CLASSES,
        AVATAR_SIZE_CLASSES[resolvedSize()],
        TEXT_SIZE_CLASSES[resolvedSize()],
        own.class,
      )}
    >
      {wrapPrimitiveTextChildren(own.children, "")}
    </View>
  );
}

/**
 * Overlapping horizontal avatar stack wrapping `nsh/base` `AvatarGroup` with configurable `limit`,
 * `total`, automatic `+N` overflow badge, and optional custom `overflow` slot.
 */
export function AvatarGroup(props: AvatarGroupProps) {
  const [own, rest] = split(props, [
    "size",
    "limit",
    "total",
    "overflow",
    "overflowClass",
    "class",
    "children",
  ]);

  const resolvedSize = (): AvatarSize => own.size ?? "default";
  const resolvedLimit = () => own.limit ?? 3;

  return (
    <AvatarGroupSizeContext.Provider value={() => own.size}>
      {() => {
        const limit = resolvedLimit();
        const useDefaultOverflow = own.overflow === undefined;
        const size = resolvedSize();

        if (!useDefaultOverflow) {
          return (
            <BaseAvatarGroup
              {...rest}
              limit={limit}
              total={own.total}
              class={cn(GROUP_BASE_CLASSES, own.class)}
              overflowClass={own.overflowClass}
              overflow={own.overflow}
            >
              {own.children}
            </BaseAvatarGroup>
          );
        }

        const resolved = resolveChildrenOnce(own.children);
        const shown = Math.min(resolved.count, limit);
        const effectiveTotal = own.total ?? resolved.count;
        const hiddenCount = Math.max(0, effectiveTotal - shown);

        return (
          <BaseAvatarGroup
            {...rest}
            limit={limit}
            total={own.total}
            class={cn(GROUP_BASE_CLASSES, own.class)}
            overflowClass={cn(
              GROUP_COUNT_BASE_CLASSES,
              AVATAR_SIZE_CLASSES[size],
              TEXT_SIZE_CLASSES[size],
              own.overflowClass ?? undefined,
            )}
            overflow={hiddenCount > 0 ? <Text>{`+${hiddenCount}`}</Text> : undefined}
          >
            {resolved.elements}
          </BaseAvatarGroup>
        );
      }}
    </AvatarGroupSizeContext.Provider>
  );
}
