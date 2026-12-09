import { split, type JSX } from "nsh";
import {
  Slider as BaseSlider,
  type Axis,
  type SliderProps as BaseSliderProps,
  type SliderValue,
} from "nsh/base";
import { cn } from "../cn";

export type { SliderValue };
export type SliderOrientation = "horizontal" | "vertical";

export interface SliderProps extends Omit<BaseSliderProps, "axis"> {
  /** Slider orientation (`"horizontal"` or `"vertical"`, default `"horizontal"`). */
  orientation?: SliderOrientation;
  /** Alias for `orientation` matching `nsh/base` `Slider`. */
  axis?: Axis;
}

const HORIZONTAL_ROOT_CLASSES = "w-full px-3 py-2 disabled:opacity-50";
const VERTICAL_ROOT_CLASSES = "h-48 px-2 py-3 items-center disabled:opacity-50";

const HORIZONTAL_TRACK_CLASSES = "h-7 w-full justify-center";
const VERTICAL_TRACK_CLASSES = "w-7 h-full items-center";

const HORIZONTAL_INDICATOR_CLASSES =
  "h-3 w-full rounded-full border-2 border-border bg-secondary";
const VERTICAL_INDICATOR_CLASSES =
  "w-3 h-full rounded-full border-2 border-border bg-secondary";

const RANGE_CLASSES = "rounded-full bg-primary";
const THUMB_CLASSES =
  "size-5 rounded-full border-2 border-border bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50";

/** Neobrutalist single-value or two-thumb range slider wrapping `nsh/base` `Slider`. */
export function Slider(props: SliderProps): JSX.Element {
  const [own, rest] = split(props, [
    "orientation",
    "axis",
    "class",
    "trackClass",
    "indicatorClass",
    "rangeClass",
    "thumbClass",
  ]);

  const resolvedAxis: Axis = own.orientation ?? own.axis ?? "horizontal";
  const isVertical = resolvedAxis === "vertical";

  return (
    <BaseSlider
      {...rest}
      axis={resolvedAxis}
      class={cn(
        isVertical ? VERTICAL_ROOT_CLASSES : HORIZONTAL_ROOT_CLASSES,
        own.class,
      )}
      trackClass={cn(
        isVertical ? VERTICAL_TRACK_CLASSES : HORIZONTAL_TRACK_CLASSES,
        own.trackClass,
      )}
      indicatorClass={cn(
        isVertical ? VERTICAL_INDICATOR_CLASSES : HORIZONTAL_INDICATOR_CLASSES,
        own.indicatorClass,
      )}
      rangeClass={cn(RANGE_CLASSES, own.rangeClass)}
      thumbClass={cn(THUMB_CLASSES, own.thumbClass)}
    />
  );
}
