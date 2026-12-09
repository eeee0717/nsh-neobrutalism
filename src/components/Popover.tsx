import { split, Text, View, type TextProps, type ViewProps } from "nsh";
import {
  Popover as BasePopover,
  type PopoverProps as BasePopoverProps,
} from "nsh/base";
import { cn } from "../cn";
import { wrapPrimitiveTextChildren } from "../internal/children";

export interface PopoverProps extends BasePopoverProps {}
export interface PopoverContentProps extends ViewProps {}
export interface PopoverHeaderProps extends ViewProps {}
export interface PopoverTitleProps extends TextProps {}
export interface PopoverDescriptionProps extends TextProps {}

const DEFAULT_POPUP_CLASS =
  "border-2 border-border rounded-(--radius) bg-primary text-primary-foreground shadow-[4px_4px_0_0_var(--border)] p-4";

const DEFAULT_POPOVER_TEXT_CLASS = "text-sm font-medium text-primary-foreground";

/**
 * Neobrutalist anchored popover wrapping `nsh/base` `Popover` with a 2px border,
 * 4px hard offset shadow, idiomatic `trigger` prop, and Escape/outside-press dismissal.
 */
export function Popover(props: PopoverProps) {
  const [own, rest] = split(props, [
    "placement",
    "align",
    "offset",
    "margin",
    "popupClass",
    "class",
    "children",
  ]);

  return (
    <BasePopover
      {...rest}
      placement={own.placement ?? "bottom"}
      align={own.align ?? "center"}
      offset={own.offset ?? 6}
      margin={own.margin ?? 8}
      class={own.class}
      popupClass={cn(DEFAULT_POPUP_CLASS, own.popupClass)}
    >
      {wrapPrimitiveTextChildren(own.children, DEFAULT_POPOVER_TEXT_CLASS)}
    </BasePopover>
  );
}

/** Structured body container rendered inside `Popover` children. */
export function PopoverContent(props: PopoverContentProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <View {...rest} class={cn("flex flex-col gap-3", own.class)}>
      {own.children}
    </View>
  );
}

/** Header section grouping `PopoverTitle` and `PopoverDescription`. */
export function PopoverHeader(props: PopoverHeaderProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <View {...rest} class={cn("flex flex-col gap-1", own.class)}>
      {own.children}
    </View>
  );
}

/** Bold heading text inside `PopoverHeader`. */
export function PopoverTitle(props: PopoverTitleProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <Text
      {...rest}
      class={cn("text-sm font-bold leading-none text-primary-foreground", own.class)}
    >
      {own.children}
    </Text>
  );
}

/** Supporting description text inside `PopoverHeader`. */
export function PopoverDescription(props: PopoverDescriptionProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <Text
      {...rest}
      class={cn("text-sm font-medium leading-snug text-primary-foreground", own.class)}
    >
      {own.children}
    </Text>
  );
}
