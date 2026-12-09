import { split, View, type ViewProps } from "nsh";
import {
  HoverCard as BaseHoverCard,
  type HoverCardProps as BaseHoverCardProps,
} from "nsh/base";
import { cn } from "../cn";
import { wrapPrimitiveTextChildren } from "../internal/children";

export interface HoverCardProps extends BaseHoverCardProps {}
export interface HoverCardContentProps extends ViewProps {}

const DEFAULT_POPUP_CLASS =
  "w-64 border-2 border-border rounded-(--radius) bg-primary text-primary-foreground shadow-[4px_4px_0_0_var(--border)] p-4";

const DEFAULT_HOVER_CARD_TEXT_CLASS = "text-sm font-medium text-primary-foreground";

/**
 * Neobrutalist hover preview card wrapping `nsh/base` `HoverCard` with pointer
 * `openDelay`/`closeDelay`, interactive card content, and immediate Escape/outside-press dismissal.
 *
 * Note: Underlying `nsh/base` `HoverCard` is pointer-triggered on desktop (hover on desktop,
 * press on touch screens) and does not open on keyboard focus.
 */
export function HoverCard(props: HoverCardProps) {
  const [own, rest] = split(props, [
    "openDelay",
    "closeDelay",
    "placement",
    "align",
    "offset",
    "margin",
    "popupClass",
    "class",
    "children",
  ]);

  return (
    <BaseHoverCard
      {...rest}
      openDelay={own.openDelay ?? 600}
      closeDelay={own.closeDelay ?? 300}
      placement={own.placement ?? "bottom"}
      align={own.align ?? "center"}
      offset={own.offset ?? 6}
      margin={own.margin ?? 8}
      class={own.class}
      popupClass={cn(DEFAULT_POPUP_CLASS, own.popupClass)}
    >
      {wrapPrimitiveTextChildren(own.children, DEFAULT_HOVER_CARD_TEXT_CLASS)}
    </BaseHoverCard>
  );
}

/** Optional structured body container rendered inside `HoverCard` children. */
export function HoverCardContent(props: HoverCardContentProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <View {...rest} class={cn("flex flex-col gap-2", own.class)}>
      {own.children}
    </View>
  );
}
