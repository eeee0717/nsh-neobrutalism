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
  type ViewProps,
} from "nsh";
import {
  Button as BaseButton,
  Link as BaseLink,
  Pagination as BasePagination,
  type LinkOpenWith,
  type PaginationItemKind,
  type PaginationItemState,
  type PaginationProps as BasePaginationProps,
} from "nsh/base";
import { Icon } from "nsh-icon";
import { ChevronLeft, ChevronRight, Ellipsis } from "nsh-icon-lucide";
import { cn } from "../cn";
import { wrapPrimitiveTextChildren } from "../internal/children";
import { mergeStyleProps, PRESS_TRANSITION_STYLE } from "../internal/style";
import type { ButtonSize } from "./Button";

export type { PaginationItemKind, PaginationItemState };
export type PaginationLinkSize = ButtonSize;

export interface PaginationProps
  extends Omit<BasePaginationProps, "page" | "totalPages"> {
  /**
   * Controlled 1-indexed active page in data-driven mode (`totalPages` provided).
   * Omit to use uncontrolled state initialized from `defaultPage`.
   */
  page?: number;
  /**
   * Initial 1-indexed active page for uncontrolled data-driven mode.
   * @default 1
   */
  defaultPage?: number;
  /**
   * Total page count (`>= 1`). When provided, `Pagination` operates in
   * data-driven mode backed by `nsh/base` `Pagination`; when omitted, it renders
   * a `role="navigation"` container for declarative `PaginationContent` children.
   */
  totalPages?: number;
  /** Override the default `ChevronLeft` Chrome Icon for data-driven Previous button. */
  previousIcon?: JSX.Element;
  /** Override the default `ChevronRight` Chrome Icon for data-driven Next button. */
  nextIcon?: JSX.Element;
  /** Override the default `MoreHorizontal` (`Ellipsis`) Chrome Icon for data-driven ellipsis items. */
  ellipsisIcon?: JSX.Element;
}

export interface PaginationContentProps extends ViewProps {}

export interface PaginationItemProps extends ViewProps {}

export interface PaginationLinkProps
  extends Omit<
    ComponentHostProps,
    "accessibilityLabel" | "accessibilityHint" | "role"
  > {
  /** Marks this page link as the active current page (`selected` + `aria-current="page"`). */
  isActive?: boolean;
  /** Button size preset (`"icon"` by default for page links, `"default"` for Previous/Next). */
  size?: PaginationLinkSize;
  /** Optional URL/route target; when provided, renders `nsh/base` `Link` instead of `Button`. */
  href?: string | null;
  /** Optional hover link title when `href` is set. */
  title?: string | null;
  /** Link opening behavior (`"system"` or `"app"`) when `href` is set. */
  openWith?: LinkOpenWith;
  /** Disables pointer and keyboard activation. */
  disabled?: boolean;
  accessibilityLabel?: string | null;
  accessibilityHint?: string | null;
  role?: AccessibilityRole | null;
  hitSlop?: number | Partial<Edges>;
  onPress?: () => void;
  onOpen?: (event: { href: string }) => void;
  children?: JSX.Element;
}

export interface PaginationPreviousProps extends PaginationLinkProps {
  /** Override the default `ChevronLeft` Chrome Icon when `children` are omitted. */
  icon?: JSX.Element;
  /** Label text rendered beside the icon when `children` are omitted (default `"Previous"`). */
  label?: string;
}

export interface PaginationNextProps extends PaginationLinkProps {
  /** Override the default `ChevronRight` Chrome Icon when `children` are omitted. */
  icon?: JSX.Element;
  /** Label text rendered beside the icon when `children` are omitted (default `"Next"`). */
  label?: string;
}

export interface PaginationEllipsisProps extends ViewProps {
  /** Override the default `MoreHorizontal` (`Ellipsis`) Chrome Icon when `children` are omitted. */
  icon?: JSX.Element;
}

interface PaginationContextValue {
  disabled: () => boolean;
}

const PaginationContext = context<PaginationContextValue>({
  disabled: () => false,
});

const ITEM_SHARED_CLASSES =
  "group items-center justify-center gap-1 rounded-(--radius) border-2 border-border bg-background text-foreground font-medium selected:bg-primary selected:text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50";

const ITEM_BASE_CLASSES = cn("flex flex-row", ITEM_SHARED_CLASSES);

const DATA_ITEM_CLASSES =
  "group min-w-10 h-10 items-center justify-center rounded-(--radius) focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50";

const ITEM_TEXT_CLASSES =
  "text-sm font-medium leading-none text-foreground group-selected:text-primary-foreground";

const LINK_SIZE_CLASSES: Record<PaginationLinkSize, string> = {
  default: "h-10 px-3 text-sm",
  xs: "h-8 px-2 text-xs",
  sm: "h-8 px-2.5 text-xs",
  lg: "h-10 px-4 text-sm",
  icon: "size-10",
  "icon-xs": "size-8",
  "icon-sm": "size-8",
  "icon-lg": "size-10",
};

function PaginationIconSlot(props: { icon?: JSX.Element; fallback: JSX.Element }) {
  return (
    <View class="flex items-center justify-center text-foreground group-hover:text-primary-foreground">
      {props.icon !== undefined ? props.icon : props.fallback}
    </View>
  );
}

/**
 * Neobrutalist Pagination supporting both NSH-idiomatic data-driven mode
 * (`totalPages` provided, backed by `nsh/base` `Pagination`) and declarative
 * sub-Component composition mode (`PaginationContent`, `PaginationItem`,
 * `PaginationLink`, `PaginationPrevious`, `PaginationNext`, `PaginationEllipsis`).
 */
export function Pagination(props: PaginationProps) {
  const [own, rest] = split(props, [
    "page",
    "defaultPage",
    "totalPages",
    "visiblePages",
    "compact",
    "disabled",
    "accessibilityLabel",
    "previousAccessibilityLabel",
    "nextAccessibilityLabel",
    "itemClass",
    "itemStyle",
    "renderItem",
    "previousIcon",
    "nextIcon",
    "ellipsisIcon",
    "onChange",
    "role",
    "web",
    "class",
    "children",
  ]);

  const internalPage = signal(own.defaultPage ?? 1);
  const currentPage = () =>
    own.page !== undefined ? own.page : internalPage();

  if (own.totalPages !== undefined) {
    const defaultRenderItem = (item: PaginationItemState): JSX.Element => {
      const face = (children: JSX.Element) => (
        <View class="h-10 min-w-10 items-center justify-center rounded-(--radius) border-2 border-border bg-background px-2.5 group-selected:bg-primary">
          {children}
        </View>
      );
      switch (item.kind) {
        case "previous":
          return face(
            <PaginationIconSlot
              icon={own.previousIcon}
              fallback={<Icon icon={ChevronLeft} size={16} />}
            />
          );
        case "next":
          return face(
            <PaginationIconSlot
              icon={own.nextIcon}
              fallback={<Icon icon={ChevronRight} size={16} />}
            />
          );
        case "ellipsis":
          return (
            <PaginationIconSlot
              icon={own.ellipsisIcon}
              fallback={<Icon icon={Ellipsis} size={16} />}
            />
          );
        case "page":
          return face(<Text class={ITEM_TEXT_CLASSES}>{String(item.page)}</Text>);
      }
    };

    return (
      <BasePagination
        {...rest}
        page={currentPage()}
        totalPages={own.totalPages}
        visiblePages={own.visiblePages}
        compact={own.compact}
        disabled={own.disabled}
        accessibilityLabel={
          own.accessibilityLabel !== undefined
            ? own.accessibilityLabel
            : "pagination"
        }
        previousAccessibilityLabel={own.previousAccessibilityLabel}
        nextAccessibilityLabel={own.nextAccessibilityLabel}
        itemClass={cn(
          own.renderItem === undefined ? DATA_ITEM_CLASSES : cn(ITEM_SHARED_CLASSES, "min-w-10 h-10 px-2.5 text-sm"),
          own.itemClass,
        )}
        itemStyle={mergeStyleProps(PRESS_TRANSITION_STYLE, own.itemStyle)}
        renderItem={own.renderItem !== undefined ? own.renderItem : defaultRenderItem}
        onChange={(event) => {
          if (own.page === undefined) {
            internalPage.set(event.page);
          }
          own.onChange?.(event);
        }}
        class={cn("flex flex-row flex-wrap items-center justify-center gap-1", own.class)}
      >
        {own.children}
      </BasePagination>
    );
  }

  return (
    <PaginationContext.Provider value={{ disabled: () => Boolean(own.disabled) }}>
      <View
        {...rest}
        role={own.role ?? "navigation"}
        accessibilityLabel={
          own.accessibilityLabel !== undefined
            ? (own.accessibilityLabel ?? undefined)
            : "pagination"
        }
        web={own.web ?? { element: "nav" }}
        class={cn("flex flex-row items-center justify-center", own.class)}
      >
        {own.children}
      </View>
    </PaginationContext.Provider>
  );
}

/** Horizontal wrapping list container for declarative pagination items (`role="list"`). */
export function PaginationContent(props: PaginationContentProps) {
  const [own, rest] = split(props, ["role", "web", "class", "children"]);

  return (
    <View
      {...rest}
      role={own.role ?? "list"}
      web={own.web ?? { element: "ul" }}
      class={cn("flex flex-row flex-wrap items-center justify-center gap-1", own.class)}
    >
      {own.children}
    </View>
  );
}

/** Single item wrapper inside `PaginationContent`. */
export function PaginationItem(props: PaginationItemProps) {
  const [own, rest] = split(props, ["web", "class", "children"]);

  return (
    <View
      {...rest}
      web={own.web ?? { element: "li" }}
      class={cn("flex items-center justify-center", own.class)}
    >
      {own.children}
    </View>
  );
}

/**
 * Interactive page link or button inside a declarative `Pagination`.
 * Renders `nsh/base` `Link` when `href` is set, or `nsh/base` `Button` otherwise.
 */
export function PaginationLink(props: PaginationLinkProps) {
  const [own, rest] = split(props, [
    "isActive",
    "size",
    "href",
    "title",
    "openWith",
    "disabled",
    "accessibilityLabel",
    "accessibilityHint",
    "role",
    "accessibilityState",
    "hitSlop",
    "onPress",
    "onOpen",
    "class",
    "style",
    "children",
  ]);
  const ctx = PaginationContext();
  const isDisabled = () => Boolean(own.disabled || ctx.disabled());
  const isActive = () => Boolean(own.isActive);
  const resolvedClass = () =>
    cn(
      ITEM_BASE_CLASSES,
      LINK_SIZE_CLASSES[own.size ?? "icon"],
      isActive() &&
        "bg-primary text-primary-foreground",
      own.class,
    );
  const resolvedTextClass = () =>
    cn(ITEM_TEXT_CLASSES, isActive() && "text-primary-foreground");
  const resolvedStyle = mergeStyleProps(PRESS_TRANSITION_STYLE, own.style);
  const resolvedState = () => ({
    ...own.accessibilityState,
    selected: isActive(),
    ...(isActive() ? { current: "page" as const } : {}),
  });

  if (own.href !== undefined && own.href !== null) {
    return (
      <BaseLink
        {...rest}
        href={own.href}
        title={own.title}
        openWith={own.openWith}
        current={isActive()}
        disabled={isDisabled()}
        accessibilityLabel={own.accessibilityLabel}
        accessibilityHint={own.accessibilityHint}
        role={own.role ?? undefined}
        accessibilityState={resolvedState()}
        hitSlop={own.hitSlop}
        onOpen={own.onOpen}
        onPress={own.onPress}
        style={resolvedStyle}
        class={resolvedClass()}
      >
        {wrapPrimitiveTextChildren(own.children, resolvedTextClass())}
      </BaseLink>
    );
  }

  return (
    <BaseButton
      {...rest}
      disabled={isDisabled()}
      accessibilityLabel={own.accessibilityLabel}
      accessibilityHint={own.accessibilityHint}
      role={own.role}
      accessibilityState={resolvedState()}
      hitSlop={own.hitSlop}
      onPress={own.onPress}
      style={resolvedStyle}
      class={resolvedClass()}
    >
      {wrapPrimitiveTextChildren(own.children, resolvedTextClass())}
    </BaseButton>
  );
}

function PaginationDirectionalLink(
  props: PaginationPreviousProps & { direction: "previous" | "next" },
) {
  const [own, rest] = split(props, [
    "direction",
    "icon",
    "label",
    "size",
    "accessibilityLabel",
    "class",
    "children",
  ]);
  const isPrevious = own.direction === "previous";
  const iconEl =
    own.icon !== undefined ? (
      own.icon
    ) : (
      <Icon icon={isPrevious ? ChevronLeft : ChevronRight} size={16} />
    );
  const labelEl = (
    <Text class={ITEM_TEXT_CLASSES}>
      {own.label ?? (isPrevious ? "Previous" : "Next")}
    </Text>
  );

  return (
    <PaginationLink
      {...rest}
      size={own.size ?? "default"}
      accessibilityLabel={
        own.accessibilityLabel !== undefined
          ? own.accessibilityLabel
          : isPrevious
            ? "Go to previous page"
            : "Go to next page"
      }
      class={cn(isPrevious ? "ps-2.5 pe-4" : "ps-4 pe-2.5", own.class)}
    >
      {own.children !== undefined ? (
        wrapPrimitiveTextChildren(own.children, ITEM_TEXT_CLASSES)
      ) : (
        <View class="flex flex-row items-center gap-1 text-foreground group-hover:text-primary-foreground">
          {isPrevious ? iconEl : labelEl}
          {isPrevious ? labelEl : iconEl}
        </View>
      )}
    </PaginationLink>
  );
}

/** Previous-page button/link inside a declarative `Pagination` with `ChevronLeft` Chrome Icon. */
export function PaginationPrevious(props: PaginationPreviousProps) {
  return <PaginationDirectionalLink {...props} direction="previous" />;
}

/** Next-page button/link inside a declarative `Pagination` with `ChevronRight` Chrome Icon. */
export function PaginationNext(props: PaginationNextProps) {
  return <PaginationDirectionalLink {...props} direction="next" />;
}

/** Ellipsis indicator inside a declarative `Pagination` with `"More pages"` accessibility label. */
export function PaginationEllipsis(props: PaginationEllipsisProps) {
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
          : "More pages"
      }
      class={cn(
        "flex size-9 items-center justify-center rounded-(--radius) text-foreground",
        own.class,
      )}
    >
      {own.children !== undefined ? (
        wrapPrimitiveTextChildren(own.children, ITEM_TEXT_CLASSES)
      ) : own.icon !== undefined ? (
        own.icon
      ) : (
        <Icon icon={Ellipsis} size={16} />
      )}
    </View>
  );
}
