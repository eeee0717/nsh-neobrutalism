import { Animated, computed, createAnimatedValue, effect, reduceMotion, signal, token, type StyleProp, type ViewStyle } from "nsh";

export function useSelectionFill(
  selected: () => boolean,
  enabled: () => boolean,
  base: "background" | "secondary" = "secondary",
) {
  const progress = createAnimatedValue(selected() ? 1 : 0);
  const animating = signal(false);
  const color = computed(() => progress.interpolate({
    inputRange: [0, 1],
    outputRange: [token(base), token("primary")],
  }));

  effect(() => {
    const target = selected() ? 1 : 0;
    if (!enabled() || reduceMotion()) {
      progress.set(target);
      animating.set(false);
      return;
    }
    const motion = Animated.timing(progress, { toValue: target, duration: 150, easing: "ease" });
    animating.set(true);
    motion.start(({ finished }) => {
      if (finished) animating.set(false);
    });
    return () => { motion.stop(); };
  });

  return (): ViewStyle | undefined => animating() ? { backgroundColor: color() } : undefined;
}

export function popupTransitionStyle(): ViewStyle {
  return {
    transitionProperty: "opacity, transform",
    transitionDuration: reduceMotion() ? 0 : 150,
    transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
  };
}

export const POPUP_END_STYLE: ViewStyle = { opacity: 0, transform: [{ scale: 0.95 }] };

export function popupStartStyle(side?: string): ViewStyle {
  const offset = side === "left" ? { translateX: 8 }
    : side === "right" ? { translateX: -8 }
    : side === "top" ? { translateY: 8 }
    : side === "bottom" ? { translateY: -8 }
    : { translateY: 0 };
  return { opacity: 0, transform: [offset, { scale: 0.95 }] };
}

/**
 * Scoped `150ms` displacement/shadow transition for pressable Neobrutalist controls.
 * Keeps `background-color` out of `transitionProperty` so live Palette switches snap immediately.
 */
export const PRESS_TRANSITION_STYLE: ViewStyle = {
  transitionProperty: "transform, box-shadow",
  transitionDuration: 150,
  transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
};

/**
 * Resets hard shadow and hover/active displacement for buttons inside flush
 * composite containers (`ButtonGroup`, `InputGroup`, joined `ToggleGroup`).
 */
export const DISPLACEMENT_RESET_CLASSES =
  "shadow-none hover:translate-x-0 hover:translate-y-0 hover:shadow-none active:translate-x-0 active:translate-y-0 active:shadow-none";

/** Merge a base style prop underneath an optional consumer override so later styles win. */
export function mergeStyleProps<T>(
  base: StyleProp<T>,
  override: StyleProp<T> | undefined,
): StyleProp<T> {
  if (base === undefined) return override;
  if (override === undefined) return base;
  return [base, override];
}
