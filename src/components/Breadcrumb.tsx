import { split, View, windowSize, type JSX, type ViewProps } from "nsh";
import { Link as BaseLink, type LinkProps as BaseLinkProps } from "nsh/base";
import { Icon } from "nsh-icon";
import { ChevronRight, Ellipsis } from "nsh-icon-lucide";
import { cn } from "../cn";
import { wrapPrimitiveTextChildren } from "../internal/children";

export interface BreadcrumbProps extends ViewProps {}

export interface BreadcrumbListProps extends ViewProps {}

export interface BreadcrumbItemProps extends ViewProps {}

export interface BreadcrumbLinkProps extends BaseLinkProps {}

export interface BreadcrumbPageProps extends ViewProps {}

export interface BreadcrumbSeparatorProps extends ViewProps {
  /** Override the default `ChevronRight` Chrome Icon when `children` are omitted. */
  icon?: JSX.Element;
}

export interface BreadcrumbEllipsisProps extends ViewProps {
  /** Override the default `MoreHorizontal` (`Ellipsis`) Chrome Icon. */
  icon?: JSX.Element;
}

const LINK_TEXT_CLASSES =
  "text-sm font-medium text-foreground group-hover:underline";

const PAGE_TEXT_CLASSES = "text-sm font-medium text-foreground";

const SEPARATOR_TEXT_CLASSES = "text-xs font-medium text-foreground";

/**
 * Navigation landmark root for a breadcrumb trail (`role="navigation"`,
 * `accessibilityLabel="breadcrumb"` by default).
 */
export function Breadcrumb(props: BreadcrumbProps) {
  const [own, rest] = split(props, [
    "role",
    "accessibilityLabel",
    "web",
    "class",
    "children",
  ]);

  return (
    <View
      {...rest}
      role={own.role ?? "navigation"}
      accessibilityLabel={
        own.accessibilityLabel !== undefined
          ? (own.accessibilityLabel ?? undefined)
          : "breadcrumb"
      }
      web={own.web ?? { element: "nav" }}
      class={cn("flex", own.class)}
    >
      {own.children}
    </View>
  );
}

/** Ordered horizontal wrapping list of breadcrumb items (`role="list"`). */
export function BreadcrumbList(props: BreadcrumbListProps) {
  const [own, rest] = split(props, ["role", "web", "class", "children"]);

  return (
    <View
      {...rest}
      role={own.role ?? "list"}
      web={own.web ?? { element: "ol" }}
      class={cn(
        "flex flex-row flex-wrap items-center gap-1.5 text-sm font-medium text-foreground",
        windowSize().width >= 640 && "gap-2.5",
        own.class,
      )}
    >
      {own.children}
    </View>
  );
}

/** Single item wrapper inside `BreadcrumbList`. */
export function BreadcrumbItem(props: BreadcrumbItemProps) {
  const [own, rest] = split(props, ["web", "class", "children"]);

  return (
    <View
      {...rest}
      web={own.web ?? { element: "li" }}
      class={cn("flex flex-row items-center gap-1.5", own.class)}
    >
      {own.children}
    </View>
  );
}

/**
 * Interactive breadcrumb link wrapping `nsh/base` `Link` with Neobrutalism
 * hover underline and `focus-visible:ring-offset-2` keyboard ring styling.
 */
export function BreadcrumbLink(props: BreadcrumbLinkProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <BaseLink
      {...rest}
      class={cn(
        "group flex flex-row items-center rounded-(--radius) text-sm font-medium text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50",
        own.class,
      )}
    >
      {wrapPrimitiveTextChildren(own.children, LINK_TEXT_CLASSES)}
    </BaseLink>
  );
}

/**
 * Current-page segment inside a breadcrumb trail with bold foreground weight,
 * `role="link"`, `disabled: true`, and `current: "page"` accessibility state.
 */
export function BreadcrumbPage(props: BreadcrumbPageProps) {
  const [own, rest] = split(props, [
    "role",
    "accessibilityState",
    "class",
    "children",
  ]);

  return (
    <View
      {...rest}
      role={own.role ?? "link"}
      accessibilityState={{
        disabled: true,
        current: "page",
        ...own.accessibilityState,
      }}
      class={cn("flex flex-row items-center", own.class)}
    >
      {wrapPrimitiveTextChildren(own.children, PAGE_TEXT_CLASSES)}
    </View>
  );
}

/**
 * Visual separator between breadcrumb items (hidden from assistive tech).
 * Defaults to a `ChevronRight` Chrome Icon; accepts custom `children` or `icon`.
 */
export function BreadcrumbSeparator(props: BreadcrumbSeparatorProps) {
  const [own, rest] = split(props, [
    "icon",
    "role",
    "accessibilityElementsHidden",
    "class",
    "children",
  ]);

  return (
    <View
      {...rest}
      role={own.role ?? "none"}
      accessibilityElementsHidden={own.accessibilityElementsHidden ?? true}
      class={cn(
        "flex items-center justify-center text-foreground",
        own.class,
      )}
    >
      {own.children !== undefined
        ? wrapPrimitiveTextChildren(own.children, SEPARATOR_TEXT_CLASSES)
        : own.icon !== undefined
          ? own.icon
          : <Icon icon={ChevronRight} size={14} />}
    </View>
  );
}

/**
 * Collapsed breadcrumb indicator rendering `MoreHorizontal` (`Ellipsis`) Chrome Icon
 * with `"More"` accessibility label by default.
 */
export function BreadcrumbEllipsis(props: BreadcrumbEllipsisProps) {
  const [own, rest] = split(props, [
    "icon",
    "accessibilityLabel",
    "class",
    "children",
  ]);

  return (
    <View
      {...rest}
      accessibilityLabel={
        own.accessibilityLabel !== undefined
          ? (own.accessibilityLabel ?? undefined)
          : "More"
      }
      class={cn(
        "flex size-9 items-center justify-center rounded-(--radius) text-foreground",
        own.class,
      )}
    >
      {own.children !== undefined
        ? wrapPrimitiveTextChildren(own.children, PAGE_TEXT_CLASSES)
        : own.icon !== undefined
          ? own.icon
          : <Icon icon={Ellipsis} size={16} />}
    </View>
  );
}
