import {
  Scroll,
  signal,
  split,
  View,
  type ScrollProps,
  type ScrollRef,
  type StyleProp,
  type ViewStyle,
} from "nsh";
import {
  Scrollbar as BaseScrollbar,
  type Axis,
  type ScrollbarMode,
  type ScrollbarMotion,
  type ScrollbarProps as BaseScrollbarProps,
  type ScrollbarTheme,
} from "nsh/base";
import { cn } from "../cn";

export type ScrollAreaOrientation = Axis;
export type { ScrollbarMode, ScrollbarTheme };

export interface ScrollBarProps extends BaseScrollbarProps {
  /**
   * Axis of the linked scroll view (`"vertical"` or `"horizontal"`).
   * Alias for `axis`; read when the scrollbar mounts.
   * @default "vertical"
   */
  orientation?: ScrollAreaOrientation;
}

export interface ScrollAreaProps extends Omit<ScrollProps, "horizontal" | "scrollbar"> {
  /**
   * Scroll axis (`"vertical"` or `"horizontal"`).
   * @default "vertical"
   */
  orientation?: ScrollAreaOrientation;
  /**
   * Visibility mode for the linked `ScrollBar` (`"always"`, `"hover"`, or `"scrolling"`).
   * Defaults to `"always"` so the Neobrutalism track and thumb stay visible.
   * @default "always"
   */
  scrollbarMode?: ScrollbarMode;
  /**
   * Whether to render the linked Neobrutalism `ScrollBar` (`true` by default).
   * Set `false` to hide the bar or compose custom external `ScrollBar`s.
   * @default true
   */
  showScrollbar?: boolean;
  /** Extra Tailwind classes forwarded to the inner `Scroll` viewport. */
  viewportClass?: string;
  /** Inline style forwarded to the inner `Scroll` viewport. */
  viewportStyle?: StyleProp<ViewStyle>;
  /** Optional `testID` forwarded to the inner `Scroll` viewport. */
  viewportTestID?: string;
  /** Extra Tailwind classes forwarded to the linked `ScrollBar` track. */
  scrollbarClass?: string;
  /** Inline style forwarded to the linked `ScrollBar` track. */
  scrollbarStyle?: StyleProp<ViewStyle>;
  /** Optional `testID` forwarded to the linked `ScrollBar`. */
  scrollbarTestID?: string;
  /** Accessible label forwarded to the linked `ScrollBar`. */
  scrollbarAccessibilityLabel?: string | null;
  /** Extra Tailwind classes forwarded to the linked `ScrollBar` thumb. */
  thumbClass?: string | null;
  /** Inline style forwarded to the linked `ScrollBar` thumb. */
  thumbStyle?: StyleProp<ViewStyle>;
  /** Show/hide transition timing forwarded to the linked `ScrollBar`. */
  motion?: ScrollbarMotion;
  /** Minimum thumb length in points forwarded to the linked `ScrollBar` (defaults to `48`). */
  minThumbLength?: number;
}

const CONTAINER_CLASSES =
  "relative flex flex-col overflow-hidden rounded-(--radius) border-2 border-border bg-secondary shadow-[4px_4px_0_0_var(--border)]";

const VERTICAL_TRACK_CLASSES =
  "group absolute top-0 bottom-0 end-0 w-3.5 p-0.5 border-s-2 border-border bg-secondary";

const HORIZONTAL_TRACK_CLASSES =
  "group absolute start-0 end-0 bottom-0 h-3.5 p-0.5 border-t-2 border-border bg-secondary";

const THUMB_BASE_CLASSES =
  "rounded-(--radius) border border-border bg-primary hover:opacity-90 active:bg-foreground";

/**
 * Neobrutalist scrollbar wrapping `nsh/base` `Scrollbar` with a crisp `2px` bordered
 * track and solid `bg-primary` thumb.
 */
export function ScrollBar(props: ScrollBarProps) {
  const [own, rest] = split(props, [
    "axis",
    "orientation",
    "mode",
    "thumbClass",
    "accessibilityLabel",
    "class",
  ]);
  const resolvedAxis: Axis = own.axis ?? own.orientation ?? "vertical";
  const isHorizontal = resolvedAxis === "horizontal";

  return (
    <BaseScrollbar
      {...rest}
      axis={resolvedAxis}
      mode={own.mode ?? "always"}
      accessibilityLabel={
        own.accessibilityLabel !== undefined
          ? own.accessibilityLabel
          : isHorizontal
            ? "Horizontal scrollbar"
            : "Vertical scrollbar"
      }
      class={cn(
        isHorizontal ? HORIZONTAL_TRACK_CLASSES : VERTICAL_TRACK_CLASSES,
        own.class,
      )}
      thumbClass={cn(
        THUMB_BASE_CLASSES,
        isHorizontal ? "h-full" : "w-full",
        own.thumbClass,
      )}
    />
  );
}

/**
 * Neobrutalist scrollable container pairing `nsh` `Scroll` (with `>= 4px` inner
 * clearance so shadowed children are never clipped) and a linked `ScrollBar`.
 */
export function ScrollArea(props: ScrollAreaProps) {
  const [own, nonOwn] = split(props, [
    "orientation",
    "scrollbarMode",
    "showScrollbar",
    "viewportClass",
    "viewportStyle",
    "viewportTestID",
    "scrollbarClass",
    "scrollbarStyle",
    "scrollbarTestID",
    "scrollbarAccessibilityLabel",
    "thumbClass",
    "thumbStyle",
    "motion",
    "minThumbLength",
    "class",
    "style",
    "children",
  ]);
  const [scrollRest, viewRest] = split(nonOwn, [
    "ref",
    "contentClass",
    "contentStyle",
    "scrollable",
    "bounces",
    "smoothWheel",
    "contentOffset",
    "contentInset",
    "scrollbarInset",
    "keyboardDismissMode",
    "scrollValue",
    "pullValue",
    "refreshing",
    "centerContent",
    "zoomable",
    "minimumZoomScale",
    "maximumZoomScale",
    "zoomScale",
    "bouncesZoom",
    "onScroll",
    "onScrollEnd",
    "onScrollDragStart",
    "onScrollDragEnd",
    "onMomentumStart",
    "onMomentumEnd",
    "onRefresh",
  ]);

  const orientation: ScrollAreaOrientation = own.orientation ?? "vertical";
  const isHorizontal = orientation === "horizontal";
  const hasScrollbar = own.showScrollbar ?? true;
  const scrollRef = signal<ScrollRef | undefined>(undefined);

  const { ref: externalRef, contentClass, ...otherScrollProps } = scrollRest;

  return (
    <View
      {...viewRest}
      style={own.style}
      class={cn(CONTAINER_CLASSES, own.class)}
    >
      <Scroll
        {...otherScrollProps}
        testID={own.viewportTestID}
        ref={(node) => {
          scrollRef.set(node);
          if (typeof externalRef === "function") {
            externalRef(node);
          }
        }}
        horizontal={isHorizontal}
        scrollbar={false}
        style={own.viewportStyle}
        class={cn("flex-1 min-h-0 min-w-0", own.viewportClass)}
        contentClass={cn(
          "p-2",
          isHorizontal
            ? cn("flex flex-row", hasScrollbar && "pb-5")
            : cn("flex flex-col", hasScrollbar && "pe-5"),
          contentClass,
        )}
      >
        {own.children}
      </Scroll>
      {hasScrollbar ? (
        <ScrollBar
          testID={own.scrollbarTestID}
          scroll={scrollRef()}
          axis={orientation}
          mode={own.scrollbarMode ?? "always"}
          motion={own.motion}
          minThumbLength={own.minThumbLength}
          class={own.scrollbarClass}
          style={own.scrollbarStyle}
          thumbClass={own.thumbClass}
          thumbStyle={own.thumbStyle}
          accessibilityLabel={own.scrollbarAccessibilityLabel}
        />
      ) : null}
    </View>
  );
}
