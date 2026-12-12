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

export {
  DISPLACEMENT_RESET_CLASSES,
  mergeStyleProps,
  POPUP_END_STYLE,
  popupStartStyle,
  PRESS_TRANSITION_STYLE,
} from "./pure-helpers";
