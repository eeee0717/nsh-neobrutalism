import {
  Animated,
  cleanup,
  computed,
  createAnimatedValue,
  effect,
  reduceMotion,
  Scroll,
  signal,
  split,
  Text,
  View,
  type AnimatedValue,
  type CompositeAnimation,
  type MouseEvent,
  type ViewProps,
} from "nsh";
import { cn } from "../cn";
import { wrapPrimitiveTextChildren } from "../internal/children";

export interface MarqueeProps extends ViewProps {
  /** Text items rendered as Neobrutalist entries when `children` are omitted. */
  items?: readonly string[];
  /** Scroll speed in points per second (`pt/s`). Defaults to `60`. Values `<= 0` disable scrolling. */
  speed?: number;
  /** Optional explicit cycle duration in milliseconds, overriding `speed`-based calculation. */
  duration?: number;
  /** Reverse scroll direction (`-W -> 0` instead of `0 -> -W` in LTR). Defaults to `false`. */
  reverse?: boolean;
  /** Spacing in points between items and at the inter-track seam. Defaults to `32`. */
  gap?: number;
  /** Pause animation in place on pointer hover and resume linearly on leave. Defaults to `false`. */
  pauseOnHover?: boolean;
  /** Optional animated value driven by the horizontal marquee offset (`0 -> -W` in LTR), for linked effects. */
  offsetValue?: AnimatedValue;
  /** Additional Tailwind classes forwarded to each track container. */
  trackClass?: string;
}

const DEFAULT_SPEED = 60;
const DEFAULT_GAP = 32;
const ITEM_TEXT_CLASSES = "text-4xl font-medium text-foreground";

/**
 * Pure-TSX dual-track horizontal infinite ticker built on `nsh` `Animated`,
 * `onLayout` measurement, and `reduceMotion()` `<Scroll horizontal>` degradation.
 */
export function Marquee(props: MarqueeProps) {
  const [own, rest] = split(props, [
    "items",
    "speed",
    "duration",
    "reverse",
    "gap",
    "pauseOnHover",
    "offsetValue",
    "trackClass",
    "onMouseEnter",
    "onMouseLeave",
    "testID",
    "class",
    "children",
  ]);

  const offset = own.offsetValue ?? createAnimatedValue(0);
  const trackWidth = signal(0);
  const track1X = signal<number | null>(null);
  const track2X = signal<number | null>(null);
  const isRtlLayout = computed(() => {
    const x1 = track1X();
    const x2 = track2X();
    return x1 !== null && x2 !== null && x2 < x1;
  });

  let generation = 0;
  let activeAnimation: CompositeAnimation | null = null;
  let isHovered = false;
  let stoppedValue: number | null = null;
  let pendingStop: Promise<number> | null = null;

  const resolvedGap = () => {
    const g = own.gap ?? DEFAULT_GAP;
    return Number.isFinite(g) && g >= 0 ? g : DEFAULT_GAP;
  };

  const resolvedDurationMs = (width: number) => {
    if (width <= 0 || !Number.isFinite(width)) return 0;
    if (own.duration !== undefined) {
      return Number.isFinite(own.duration) && own.duration > 0
        ? own.duration
        : 0;
    }
    const speed = own.speed === undefined ? DEFAULT_SPEED : own.speed;
    if (!Number.isFinite(speed) || speed <= 0) return 0;
    const ms = (width / speed) * 1000;
    return Number.isFinite(ms) && ms > 0 ? ms : 0;
  };

  const getBounds = (width: number, reverse: boolean, rtl: boolean) => {
    if (rtl) {
      return reverse ? { start: width, end: 0 } : { start: 0, end: width };
    }
    return reverse ? { start: -width, end: 0 } : { start: 0, end: -width };
  };

  const stopRunningAnimation = () => {
    if (activeAnimation) {
      activeAnimation.stop();
      activeAnimation = null;
    }
  };

  const startLoopFromStart = (
    start: number,
    end: number,
    durationMs: number,
    gen: number,
  ) => {
    if (gen !== generation) return;
    stopRunningAnimation();
    offset.set(start);
    const loop = Animated.loop(
      Animated.timing(offset, {
        toValue: end,
        duration: durationMs,
        easing: "linear",
      }),
    );
    activeAnimation = loop;
    loop.start();
  };

  effect(() => {
    const reduced = reduceMotion();
    const width = trackWidth();
    const durationMs = resolvedDurationMs(width);
    const reverse = Boolean(own.reverse);
    const rtl = isRtlLayout();
    const pauseOnHover = Boolean(own.pauseOnHover);

    const gen = ++generation;
    stopRunningAnimation();
    stoppedValue = null;
    pendingStop = null;

    if (!pauseOnHover) {
      isHovered = false;
    }

    if (reduced || width <= 0 || durationMs <= 0) {
      offset.set(0);
      return;
    }

    const { start, end } = getBounds(width, reverse, rtl);
    if (isHovered && pauseOnHover) {
      return;
    }

    startLoopFromStart(start, end, durationMs, gen);
  });

  cleanup(() => {
    generation += 1;
    isHovered = false;
    stoppedValue = null;
    pendingStop = null;
    stopRunningAnimation();
    void offset.stop();
  });

  const handleMouseEnter = (e: MouseEvent) => {
    own.onMouseEnter?.(e);
    if (!own.pauseOnHover) return;
    isHovered = true;

    const width = trackWidth();
    const durationMs = resolvedDurationMs(width);
    if (reduceMotion() || width <= 0 || durationMs <= 0) return;

    const gen = ++generation;
    stopRunningAnimation();
    stoppedValue = null;
    pendingStop = offset.stop().then(({ value }) => {
      if (gen === generation) {
        stoppedValue = value;
      }
      return value;
    });
  };

  const handleMouseLeave = (e: MouseEvent) => {
    own.onMouseLeave?.(e);
    if (!isHovered) return;
    isHovered = false;
    if (!own.pauseOnHover) return;

    const width = trackWidth();
    const durationMs = resolvedDurationMs(width);
    if (reduceMotion() || width <= 0 || durationMs <= 0) return;

    const gen = ++generation;
    const waitStop = pendingStop;

    void (async () => {
      let resumeFrom = stoppedValue;
      if (resumeFrom === null) {
        resumeFrom = waitStop ? await waitStop : await offset.getValue();
      }
      if (gen !== generation || isHovered || reduceMotion()) return;

      const currentWidth = trackWidth();
      const currentDurationMs = resolvedDurationMs(currentWidth);
      if (currentWidth <= 0 || currentDurationMs <= 0) return;

      const { start, end } = getBounds(
        currentWidth,
        Boolean(own.reverse),
        isRtlLayout(),
      );
      const minVal = Math.min(start, end);
      const maxVal = Math.max(start, end);
      const clamped = Math.min(maxVal, Math.max(minVal, resumeFrom));
      const remainingFraction = Math.min(
        1,
        Math.max(0, Math.abs(end - clamped) / currentWidth),
      );
      const remainingDuration = remainingFraction * currentDurationMs;

      stoppedValue = null;
      pendingStop = null;

      if (remainingDuration > 0) {
        offset.set(clamped);
        const finishCycle = Animated.timing(offset, {
          toValue: end,
          duration: remainingDuration,
          easing: "linear",
        });
        activeAnimation = finishCycle;
        const result = await finishCycle.start();
        if (
          !result.finished ||
          gen !== generation ||
          isHovered ||
          reduceMotion()
        ) {
          return;
        }
      }

      startLoopFromStart(start, end, currentDurationMs, gen);
    })();
  };

  const renderTrackContent = () => {
    const kids = own.children;
    if (kids !== undefined && kids !== null) {
      return wrapPrimitiveTextChildren(kids, ITEM_TEXT_CLASSES);
    }
    return (own.items ?? []).map((item) => (
      <Text class={ITEM_TEXT_CLASSES}>{item}</Text>
    ));
  };

  const trackStyle = () => {
    const gap = resolvedGap();
    return { gap, paddingHorizontal: gap / 2 };
  };

  const track1TestID = () =>
    own.testID ? `${own.testID}-track-1` : undefined;
  const track2TestID = () =>
    own.testID ? `${own.testID}-track-2` : undefined;

  return (
    <View
      {...rest}
      testID={own.testID}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      class={cn(
        "overflow-hidden border-y-2 border-border bg-secondary text-foreground py-12",
        own.class,
      )}
    >
      {reduceMotion() ? (
        <Scroll
          horizontal
          testID={own.testID ? `${own.testID}-scroll` : undefined}
          class="w-full"
          contentStyle={{ paddingHorizontal: resolvedGap() / 2 }}
        >
          <View
            testID={track1TestID()}
            style={{ gap: resolvedGap() }}
            class={cn("flex-row items-center shrink-0", own.trackClass)}
          >
            {renderTrackContent()}
          </View>
        </Scroll>
      ) : (
        <View
          class="flex-row items-center"
          style={{ transform: [{ translateX: offset }] }}
        >
          <View
            testID={track1TestID()}
            onLayout={(e) => {
              const width = e.bounds.size.width;
              const x = e.bounds.origin.x;
              if (Number.isFinite(width) && width !== trackWidth()) {
                trackWidth.set(width);
              }
              if (Number.isFinite(x) && x !== track1X()) {
                track1X.set(x);
              }
            }}
            style={trackStyle()}
            class={cn("flex-row items-center shrink-0", own.trackClass)}
          >
            {renderTrackContent()}
          </View>
          <View
            testID={track2TestID()}
            accessibilityElementsHidden={true}
            onLayout={(e) => {
              const x = e.bounds.origin.x;
              if (Number.isFinite(x) && x !== track2X()) {
                track2X.set(x);
              }
            }}
            style={trackStyle()}
            class={cn("flex-row items-center shrink-0", own.trackClass)}
          >
            {renderTrackContent()}
          </View>
        </View>
      )}
    </View>
  );
}
