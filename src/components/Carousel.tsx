import { cleanup, computed, context, effect, keymap, signal, split, View, type Bounds, type JSX } from "nsh";
import {
  Button as BaseButton,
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
import { rtlPageMap, type SlideFrame } from "../internal/geometry";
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
  reversed: () => boolean;
  mapIndex: (index: number) => number;
  registerItem: () => (bounds: Bounds) => void;
  setViewportWidth: (width: number) => void;
  sharesStop: (index: number) => boolean;
  select: (index: number) => void;
}

const CarouselContext = context<CarouselContextValue>({
  axis: () => "horizontal",
  reversed: () => false,
  mapIndex: (index) => index,
  registerItem: () => () => {},
  setViewportWidth: () => {},
  sharesStop: () => false,
  select: () => {},
});

function normalizeCarouselIndex(index: number): number {
  return typeof index === "number" && Number.isFinite(index) ? Math.max(0, Math.trunc(index)) : 0;
}

const CONTROL_BUTTON_CLASSES =
  "flex flex-row items-center justify-center size-8 rounded-(--radius) border-2 border-border bg-primary text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50";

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
  const [own, rest] = split(props, [
    "axis", "orientation", "class", "children", "index", "defaultIndex", "onChange", "onFocus", "onBlur",
  ]);
  const resolvedAxis: Axis = own.axis ?? own.orientation ?? "horizontal";
  const looping = Boolean(props.looping);
  const rightToLeft = signal(false);
  const slides = signal<(() => SlideFrame | undefined)[]>([]);
  const viewportWidth = signal(0);
  const localIndex = signal(normalizeCarouselIndex(own.defaultIndex ?? 0));
  const focused = signal(false);
  const registerItem = () => {
    const frame = signal<SlideFrame | undefined>(undefined);
    slides.update(items => [...items, frame]);
    cleanup(() => slides.update(items => items.filter(item => item !== frame)));
    return (bounds: Bounds) => frame.set({ start: bounds.origin.x, width: bounds.size.width });
  };
  const pageMap = computed(() => {
    if (!rightToLeft() || !viewportWidth()) return undefined;
    const frames = slides().map(read => read()).filter((frame): frame is SlideFrame => !!frame && frame.width > 0);
    return frames.length && frames.length === slides().length
      ? rtlPageMap(frames, viewportWidth(), looping) : undefined;
  });
  const clampLogical = (index: number) => {
    const safe = normalizeCarouselIndex(index);
    const count = slides().length;
    return count > 0 ? Math.min(safe, count - 1) : safe;
  };
  const project = (index: number, mapping?: number[]) => {
    const safe = normalizeCarouselIndex(index);
    if (!rightToLeft()) return safe;
    const last = Math.max(0, slides().length - 1);
    return mapping?.[Math.min(last, safe)] ?? Math.max(0, last - safe);
  };
  const toPhysical = (index: number) => project(index, pageMap()?.toPhysical);
  const toLogical = (index: number) => project(index, pageMap()?.toLogical);
  const selectedIndex = () => {
    const last = Math.max(0, slides().length - 1);
    return Math.min(last, normalizeCarouselIndex(own.index ?? localIndex()));
  };
  const sharesStop = (index: number) => {
    if (!rightToLeft() || index < 0 || index >= slides().length || index === selectedIndex()) return false;
    const stop = toPhysical(index);
    return toLogical(stop) !== index || stop === toPhysical(selectedIndex());
  };
  const select = (index: number) => {
    if (typeof index !== "number" || !Number.isFinite(index)) return;
    const bounded = clampLogical(index);
    if (bounded === clampLogical(own.index ?? localIndex())) return;
    if (own.index == null) localIndex.set(bounded);
    own.onChange?.({ index: bounded });
  };
  effect(() => {
    if (!rightToLeft() || !focused()) return;
    const options = { when: "notEditing", overFocused: true } as const;
    cleanup(keymap.bind("home", () => select(0), options));
    cleanup(keymap.bind("end", () => select(Math.max(0, slides().length - 1)), options));
  });

  return (
    <CarouselContext.Provider value={{
      axis: () => resolvedAxis,
      reversed: rightToLeft,
      mapIndex: (index) => (index >= slides().length ? normalizeCarouselIndex(index) : toPhysical(index)),
      registerItem,
      setViewportWidth: viewportWidth.set,
      sharesStop,
      select,
    }}>
      <BaseCarousel
        {...rest}
        axis={resolvedAxis}
        index={toPhysical(own.index ?? localIndex())}
        onChange={({ index }) => {
          if (index !== toPhysical(own.index ?? localIndex())) select(toLogical(index));
        }}
        onFocus={() => {
          focused.set(true);
          own.onFocus?.();
        }}
        onBlur={() => {
          focused.set(false);
          own.onBlur?.();
        }}
        class={cn(
          "relative flex flex-col gap-3 rounded-(--radius) focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          own.class,
        )}
      >
        {resolvedAxis === "horizontal" && (
          <View class="absolute left-0 top-0 w-2 h-px flex-row pointer-events-none" accessibilityElementsHidden>
            <View class="size-px" onLayout={({ bounds }) => rightToLeft.set(bounds.origin.x > 0)} />
          </View>
        )}
        {own.children}
      </BaseCarousel>
    </CarouselContext.Provider>
  );
}

/**
 * Scrollable viewport for `CarouselItem` slides over `nsh/base` `CarouselContent`.
 *
 * Slide gutters are inside each item's basis, including when several slides share the viewport.
 */
export function CarouselContent(props: CarouselContentProps) {
  const [own, rest] = split(props, ["class", "onLayout", "children"]);
  const ctx = CarouselContext();

  return (
    <BaseCarouselContent
      {...rest}
      onLayout={(event) => {
        ctx.setViewportWidth(event.bounds.size.width);
        own.onLayout?.(event);
      }}
      class={cn(
        "flex",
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
  const [own, rest] = split(props, ["class", "onLayout", "children"]);
  const setFrame = CarouselContext().registerItem();

  return (
    <BaseCarouselItem
      {...rest}
      onLayout={(event) => {
        setFrame(event.bounds);
        own.onLayout?.(event);
      }}
      class={cn("shrink-0 basis-full p-1.5", own.class)}
    >
      {own.children}
    </BaseCarouselItem>
  );
}

function CarouselControl(props: CarouselPreviousProps & { next?: boolean }) {
  const [own, rest] = split(props, [
    "next",
    "icon",
    "accessibilityLabel",
    "class",
    "style",
    "children",
  ]);
  const ctx = CarouselContext();

  return () => {
    const forward = Boolean(own.next) !== ctx.reversed();
    const Control = forward ? BaseCarouselNext : BaseCarouselPrevious;
    const icon = ctx.axis() === "vertical"
      ? (forward ? ArrowDown : ArrowUp)
      : (forward ? ArrowRight : ArrowLeft);
    return (
      <Control
        {...rest}
        accessibilityLabel={own.accessibilityLabel !== undefined ? own.accessibilityLabel : own.next ? "Next slide" : "Previous slide"}
        style={mergeStyleProps(PRESS_TRANSITION_STYLE, own.style)}
        class={cn(CONTROL_BUTTON_CLASSES, own.class)}
      >
        {own.children !== undefined
          ? wrapPrimitiveTextChildren(own.children, CONTROL_TEXT_CLASSES)
          : own.icon !== undefined ? own.icon : <Icon icon={icon} size={16} />}
      </Control>
    );
  };
}

export function CarouselPrevious(props: CarouselPreviousProps) {
  return <CarouselControl {...props} />;
}

export function CarouselNext(props: CarouselNextProps) {
  return <CarouselControl {...props} next />;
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
    "index",
    "accessibilityLabel",
    "class",
    "style",
    "children",
  ]);
  const hasChildren = own.children !== undefined;
  const ctx = CarouselContext();
  const label = () => own.accessibilityLabel === undefined ? `Slide ${own.index + 1}` : own.accessibilityLabel;
  const classes = () => cn(hasChildren ? PAGINATION_BUTTON_CLASSES : PAGINATION_DOT_CLASSES, own.class);
  const content = () => hasChildren ? wrapPrimitiveTextChildren(own.children, PAGINATION_TEXT_CLASSES) : undefined;
  const style = () => mergeStyleProps(PRESS_TRANSITION_STYLE, own.style);
  return () => ctx.sharesStop(own.index) ? (
    <BaseButton {...rest} accessibilityLabel={label()} selected={false} style={style()} class={classes()} onPress={() => ctx.select(own.index)}>
      {content()}
    </BaseButton>
  ) : (
    <BaseCarouselPaginationItem {...rest} index={ctx.mapIndex(own.index)} accessibilityLabel={label()} style={style()} class={classes()}>
      {content()}
    </BaseCarouselPaginationItem>
  );
}
