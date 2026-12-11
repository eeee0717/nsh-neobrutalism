import {
  cleanup,
  computed,
  context,
  effect,
  reduceMotion,
  signal,
  split,
  Text,
  View,
  type JSX,
  type StyleProp,
  type TextProps,
  type ViewProps,
  type ViewRef,
  type ViewStyle,
} from "nsh";
import { Progress as BaseProgress, type ProgressProps as BaseProgressProps } from "nsh/base";
import { cn } from "../cn";
import { mergeStyleProps } from "../internal/style";

export interface ProgressProps extends BaseProgressProps {
  /** Minimum value for progress normalization (default `0`). */
  min?: number;
  /** Maximum value for progress normalization (default `100`). */
  max?: number;
}

export interface ProgressTrackProps extends ViewProps {}
export interface ProgressIndicatorProps extends ViewProps {}
export interface ProgressLabelProps extends TextProps {}
export interface ProgressValueProps extends TextProps {}

interface ProgressContextValue {
  value: () => number | undefined;
  min: () => number;
  max: () => number;
  percentage: () => number;
  indeterminate: () => boolean;
  trackClass: () => string | null | undefined;
  trackStyle: () => StyleProp<ViewStyle> | undefined;
  indicatorClass: () => string | null | undefined;
  indicatorStyle: () => StyleProp<ViewStyle> | undefined;
  registerTrack: () => () => void;
}

const TRACK_BASE_CLASSES =
  "h-4 w-full overflow-hidden rounded-(--radius) border-2 border-border bg-secondary";
const INDICATOR_BASE_CLASSES = "h-full bg-primary";
const INDETERMINATE_CLASSES = "w-2/5 animate-pulse";

function useProgressMotion(
  percentage: () => number,
  indeterminate: () => boolean,
  forwardedRef?: () => ViewProps["ref"],
) {
  let view: ViewRef | undefined;
  let previous = percentage();
  let wasIndeterminate = indeterminate();
  effect(() => {
    const value = percentage();
    const unknown = indeterminate();
    if (value !== previous && !unknown && !wasIndeterminate && !reduceMotion()) {
      view?.animateLayout({ duration: 150, type: "bezier", bezier: [0.4, 0, 0.2, 1] });
    }
    previous = value;
    wasIndeterminate = unknown;
  });
  return (next: ViewRef) => {
    view = next;
    const ref = forwardedRef?.();
    if (typeof ref === "function") ref(next);
  };
}

function AnimatedProgress(props: BaseProgressProps) {
  const [own, rest] = split(props, ["ref"]);
  const ref = useProgressMotion(() => props.value ?? 0, () => Boolean(props.indeterminate), () => own.ref);
  return <BaseProgress {...rest} ref={ref} />;
}

function normalizeProgressPercentage(
  value: number | undefined,
  min = 0,
  max = 100,
): number {
  if (value === undefined || !Number.isFinite(value)) {
    return 0;
  }
  if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min) {
    return value >= max ? 100 : 0;
  }
  const pct = ((value - min) / (max - min)) * 100;
  return Math.min(100, Math.max(0, pct));
}

function indicatorBorderClass(percentage: number, indeterminate: boolean): string {
  if (indeterminate) {
    return "border-r-2 border-border";
  }
  return percentage > 0 && percentage < 100 ? "border-r-2 border-border" : "";
}

const ProgressContext = context<ProgressContextValue>({
  value: () => undefined,
  min: () => 0,
  max: () => 100,
  percentage: () => 0,
  indeterminate: () => false,
  trackClass: () => undefined,
  trackStyle: () => undefined,
  indicatorClass: () => undefined,
  indicatorStyle: () => undefined,
  registerTrack: () => () => {},
});

/** Neobrutalist progress bar supporting shorthand and compound header-above-track composition. */
export function Progress(props: ProgressProps): JSX.Element {
  const [own, rest] = split(props, [
    "value",
    "min",
    "max",
    "indeterminate",
    "accessibilityLabel",
    "trackClass",
    "trackStyle",
    "indicatorClass",
    "indicatorStyle",
    "class",
    "role",
    "accessibilityValue",
    "children",
  ]);

  const min = () => own.min ?? 0;
  const max = () => own.max ?? 100;
  const isIndeterminate = () => Boolean(own.indeterminate);
  const percentage = computed(() =>
    normalizeProgressPercentage(own.value, min(), max()),
  );

  const accessibilityValue = computed(() => {
    if (own.accessibilityValue !== undefined) {
      return own.accessibilityValue;
    }
    if (isIndeterminate()) {
      return undefined;
    }
    const rounded = Math.round(percentage());
    return {
      min: 0,
      max: 100,
      now: rounded,
      text: `${rounded}%`,
    };
  });

  if (!("children" in props)) {
    return (
      <AnimatedProgress
        {...rest}
        value={percentage()}
        indeterminate={isIndeterminate()}
        accessibilityLabel={own.accessibilityLabel}
        accessibilityValue={accessibilityValue()}
        role={own.role}
        class={cn("w-full", own.class)}
        trackClass={cn(TRACK_BASE_CLASSES, own.trackClass)}
        trackStyle={own.trackStyle}
        indicatorClass={cn(
          INDICATOR_BASE_CLASSES,
          indicatorBorderClass(percentage(), isIndeterminate()),
          isIndeterminate() && INDETERMINATE_CLASSES,
          own.indicatorClass,
        )}
        indicatorStyle={own.indicatorStyle}
      />
    );
  }

  const customTrackCount = signal(0);
  const registerTrack = () => {
    customTrackCount.update((n) => n + 1);
    return () => {
      customTrackCount.update((n) => Math.max(0, n - 1));
    };
  };

  const ctx: ProgressContextValue = {
    value: () => own.value,
    min,
    max,
    percentage,
    indeterminate: isIndeterminate,
    trackClass: () => own.trackClass,
    trackStyle: () => own.trackStyle,
    indicatorClass: () => own.indicatorClass,
    indicatorStyle: () => own.indicatorStyle,
    registerTrack,
  };

  return (
    <ProgressContext.Provider value={ctx}>
      <View
        {...rest}
        role={own.role ?? "progressbar"}
        accessibilityLabel={own.accessibilityLabel ?? undefined}
        accessibilityValue={accessibilityValue()}
        class={cn(
          "flex flex-row flex-wrap items-center justify-between gap-2 w-full",
          own.class,
        )}
      >
        {own.children}
        <If when={customTrackCount() === 0}>
          <AnimatedProgress
            value={percentage()}
            indeterminate={isIndeterminate()}
            accessibilityElementsHidden={true}
            importantForAccessibility="no-hide-descendants"
            class="w-full"
            trackClass={cn(TRACK_BASE_CLASSES, own.trackClass)}
            trackStyle={own.trackStyle}
            indicatorClass={cn(
              INDICATOR_BASE_CLASSES,
              indicatorBorderClass(percentage(), isIndeterminate()),
              isIndeterminate() && INDETERMINATE_CLASSES,
              own.indicatorClass,
            )}
            indicatorStyle={own.indicatorStyle}
          />
        </If>
      </View>
    </ProgressContext.Provider>
  );
}

/** Track container for compound `Progress` composition. */
export function ProgressTrack(props: ProgressTrackProps): JSX.Element {
  const [own, rest] = split(props, ["class", "style", "children"]);
  const ctx = ProgressContext();
  const unregister = ctx.registerTrack();
  cleanup(unregister);

  return (
    <View
      {...rest}
      class={cn(TRACK_BASE_CLASSES, ctx.trackClass(), own.class)}
      style={mergeStyleProps(ctx.trackStyle(), own.style)}
    >
      {own.children !== undefined ? own.children : <ProgressIndicator />}
    </View>
  );
}

/** Filled progress bar indicator inside `ProgressTrack`. */
export function ProgressIndicator(props: ProgressIndicatorProps): JSX.Element {
  const [own, rest] = split(props, ["class", "style", "ref"]);
  const ctx = ProgressContext();
  const indicatorRef = useProgressMotion(ctx.percentage, ctx.indeterminate, () => own.ref);

  const widthStyle = computed<ViewStyle>(() => ({
    width: ctx.indeterminate() ? "40%" : `${ctx.percentage()}%`,
  }));

  return (
    <View
      {...rest}
      ref={indicatorRef}
      class={cn(
        INDICATOR_BASE_CLASSES,
        indicatorBorderClass(ctx.percentage(), ctx.indeterminate()),
        ctx.indeterminate() && "animate-pulse",
        ctx.indicatorClass(),
        own.class,
      )}
      style={mergeStyleProps(
        widthStyle(),
        mergeStyleProps(ctx.indicatorStyle(), own.style),
      )}
    />
  );
}

/** Label text displayed above `ProgressTrack`. */
export function ProgressLabel(props: ProgressLabelProps): JSX.Element {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <Text
      {...rest}
      class={cn("text-sm font-bold text-foreground", own.class)}
    >
      {own.children}
    </Text>
  );
}

/** Formatted percentage value displayed above `ProgressTrack`. */
export function ProgressValue(props: ProgressValueProps): JSX.Element {
  const [own, rest] = split(props, ["class", "children"]);
  const ctx = ProgressContext();

  const displayText = computed(() => {
    if (ctx.indeterminate()) {
      return "";
    }
    return `${Math.round(ctx.percentage())}%`;
  });

  return (
    <Text
      {...rest}
      class={cn("ml-auto text-sm font-medium text-foreground tabular-nums", own.class)}
    >
      {own.children !== undefined ? own.children : displayText()}
    </Text>
  );
}
