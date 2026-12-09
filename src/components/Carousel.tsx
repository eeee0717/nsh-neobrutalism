import { context, split, type JSX } from "nsh";
import {
  Carousel as BaseCarousel,
  CarouselContent as BaseCarouselContent,
  CarouselItem as BaseCarouselItem,
  CarouselNext as BaseCarouselNext,
  CarouselPagination as BaseCarouselPagination,
  CarouselPaginationItem as BaseCarouselPaginationItem,
  CarouselPrevious as BaseCarouselPrevious,
  type Axis,
  type CarouselContentProps as BaseCarouselContentProps,
  type CarouselItemProps as BaseCarouselItemProps,
  type CarouselNextProps as BaseCarouselNextProps,
  type CarouselPaginationItemProps as BaseCarouselPaginationItemProps,
  type CarouselPaginationProps as BaseCarouselPaginationProps,
  type CarouselPreviousProps as BaseCarouselPreviousProps,
  type CarouselProps as BaseCarouselProps,
} from "nsh/base";
import { Icon } from "nsh-icon";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from "nsh-icon-lucide";
import { cn } from "../cn";
import { wrapPrimitiveTextChildren } from "../internal/children";
import { mergeStyleProps, PRESS_TRANSITION_STYLE } from "../internal/style";

export type CarouselOrientation = Axis;

export interface CarouselProps extends BaseCarouselProps {
  /** Alias for `axis` (`"horizontal"` or `"vertical"`). Read when the carousel mounts. */
  orientation?: CarouselOrientation;
}

export interface CarouselContentProps extends BaseCarouselContentProps {}

export interface CarouselItemProps extends BaseCarouselItemProps {}

export interface CarouselPreviousProps extends BaseCarouselPreviousProps {
  /** Override the default `ArrowLeft` (or `ArrowUp` when vertical) Chrome Icon. */
  icon?: JSX.Element;
}

export interface CarouselNextProps extends BaseCarouselNextProps {
  /** Override the default `ArrowRight` (or `ArrowDown` when vertical) Chrome Icon. */
  icon?: JSX.Element;
}

export interface CarouselPaginationProps extends BaseCarouselPaginationProps {}

export interface CarouselPaginationItemProps extends BaseCarouselPaginationItemProps {}

interface CarouselContextValue {
  axis: () => Axis;
}

const CarouselContext = context<CarouselContextValue>({
  axis: () => "horizontal",
});

const CONTROL_BUTTON_CLASSES =
  "flex flex-row items-center justify-center size-9 rounded-(--radius) border-2 border-border bg-secondary text-foreground shadow-[4px_4px_0_0_var(--border)] hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-none active:translate-x-[4px] active:translate-y-[4px] active:shadow-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50";

const CONTROL_TEXT_CLASSES = "text-sm font-semibold text-foreground";

const PAGINATION_DOT_CLASSES =
  "group flex items-center justify-center size-3.5 rounded-full border-2 border-border bg-secondary selected:bg-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-40";

const PAGINATION_BUTTON_CLASSES =
  "group flex items-center justify-center min-w-8 h-8 px-2 rounded-(--radius) border-2 border-border bg-secondary text-foreground selected:bg-primary selected:text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-40";

const PAGINATION_TEXT_CLASSES =
  "text-xs font-bold text-foreground group-selected:text-primary-foreground";

/**
 * Neobrutalist Carousel container wrapping `nsh/base` `Carousel`.
 *
 * Supports horizontal and vertical `axis` (plus `orientation` alias), `looping`,
 * controlled `index` / uncontrolled `defaultIndex`, native RTL direction, and shares
 * `axis` via `context()` to `CarouselContent`, `CarouselItem`, `CarouselPrevious`,
 * `CarouselNext`, `CarouselPagination`, and `CarouselPaginationItem`.
 */
export function Carousel(props: CarouselProps) {
  const [own, rest] = split(props, ["axis", "orientation", "class", "children"]);
  const resolvedAxis: Axis = own.axis ?? own.orientation ?? "horizontal";

  return (
    <CarouselContext.Provider value={{ axis: () => resolvedAxis }}>
      <BaseCarousel
        {...rest}
        axis={resolvedAxis}
        class={cn(
          "relative flex flex-col gap-3 rounded-(--radius) focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          own.class,
        )}
      >
        {own.children}
      </BaseCarousel>
    </CarouselContext.Provider>
  );
}

/**
 * Scrollable viewport for `CarouselItem` slides over `nsh/base` `CarouselContent`.
 *
 * Reserves `>= 4px` inner clearance (`p-1.5`) so `4px` Neobrutalism hard shadows on
 * slide cards are never clipped.
 */
export function CarouselContent(props: CarouselContentProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const ctx = CarouselContext();

  return (
    <BaseCarouselContent
      {...rest}
      class={cn(
        "flex p-1.5 gap-4",
        ctx.axis() === "vertical" ? "flex-col" : "flex-row",
        own.class,
      )}
    >
      {own.children}
    </BaseCarouselContent>
  );
}

/**
 * Individual slide container over `nsh/base` `CarouselItem`.
 *
 * Defaults to `shrink-0 basis-full` so one slide spans the viewport by default;
 * pass `basis-1/2` / `basis-1/3` or explicit sizes in `class` for multi-slide views.
 */
export function CarouselItem(props: CarouselItemProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <BaseCarouselItem {...rest} class={cn("shrink-0 basis-full", own.class)}>
      {own.children}
    </BaseCarouselItem>
  );
}

/** Previous-slide Neobrutalism icon button over `nsh/base` `CarouselPrevious`. */
export function CarouselPrevious(props: CarouselPreviousProps) {
  const [own, rest] = split(props, [
    "icon",
    "accessibilityLabel",
    "class",
    "style",
    "children",
  ]);
  const ctx = CarouselContext();

  return (
    <BaseCarouselPrevious
      {...rest}
      accessibilityLabel={
        own.accessibilityLabel !== undefined ? own.accessibilityLabel : "Previous slide"
      }
      style={mergeStyleProps(PRESS_TRANSITION_STYLE, own.style)}
      class={cn(CONTROL_BUTTON_CLASSES, own.class)}
    >
      {own.children !== undefined
        ? wrapPrimitiveTextChildren(own.children, CONTROL_TEXT_CLASSES)
        : own.icon !== undefined
          ? own.icon
          : (
              <Icon
                icon={ctx.axis() === "vertical" ? ArrowUp : ArrowLeft}
                size={16}
              />
            )}
    </BaseCarouselPrevious>
  );
}

/** Next-slide Neobrutalism icon button over `nsh/base` `CarouselNext`. */
export function CarouselNext(props: CarouselNextProps) {
  const [own, rest] = split(props, [
    "icon",
    "accessibilityLabel",
    "class",
    "style",
    "children",
  ]);
  const ctx = CarouselContext();

  return (
    <BaseCarouselNext
      {...rest}
      accessibilityLabel={
        own.accessibilityLabel !== undefined ? own.accessibilityLabel : "Next slide"
      }
      style={mergeStyleProps(PRESS_TRANSITION_STYLE, own.style)}
      class={cn(CONTROL_BUTTON_CLASSES, own.class)}
    >
      {own.children !== undefined
        ? wrapPrimitiveTextChildren(own.children, CONTROL_TEXT_CLASSES)
        : own.icon !== undefined
          ? own.icon
          : (
              <Icon
                icon={ctx.axis() === "vertical" ? ArrowDown : ArrowRight}
                size={16}
              />
            )}
    </BaseCarouselNext>
  );
}

/** Pagination indicator group over `nsh/base` `CarouselPagination`. */
export function CarouselPagination(props: CarouselPaginationProps) {
  const [own, rest] = split(props, ["accessibilityLabel", "class", "children"]);

  return (
    <BaseCarouselPagination
      {...rest}
      accessibilityLabel={
        own.accessibilityLabel !== undefined
          ? own.accessibilityLabel
          : "Slide pagination"
      }
      class={cn("flex flex-row items-center justify-center gap-2", own.class)}
    >
      {own.children}
    </BaseCarouselPagination>
  );
}

/**
 * Individual pagination indicator button over `nsh/base` `CarouselPaginationItem`.
 *
 * Renders a Neobrutalism bordered dot when `children` are omitted, or a compact
 * bordered pill/button when numbered/custom `children` are provided.
 */
export function CarouselPaginationItem(props: CarouselPaginationItemProps) {
  const [own, rest] = split(props, [
    "accessibilityLabel",
    "class",
    "style",
    "children",
  ]);
  const hasChildren = own.children !== undefined;

  return (
    <BaseCarouselPaginationItem
      {...rest}
      accessibilityLabel={
        own.accessibilityLabel !== undefined
          ? own.accessibilityLabel
          : `Slide ${props.index + 1}`
      }
      style={mergeStyleProps(PRESS_TRANSITION_STYLE, own.style)}
      class={cn(
        hasChildren ? PAGINATION_BUTTON_CLASSES : PAGINATION_DOT_CLASSES,
        own.class,
      )}
    >
      {hasChildren
        ? wrapPrimitiveTextChildren(own.children, PAGINATION_TEXT_CLASSES)
        : undefined}
    </BaseCarouselPaginationItem>
  );
}
