import type { StyleProp, ViewStyle } from "nsh";

/**
 * Scoped `150ms` displacement/shadow transition for pressable Neobrutalist controls.
 * Keeps `background-color` out of `transitionProperty` so live Palette switches snap immediately.
 */
export const PRESS_TRANSITION_STYLE: ViewStyle = {
  transitionProperty: "transform, box-shadow",
  transitionDuration: 150,
};

/** Merge a base style prop underneath an optional consumer override so later styles win. */
export function mergeStyleProps<T>(
  base: StyleProp<T>,
  override: StyleProp<T> | undefined,
): StyleProp<T> {
  if (base === undefined) return override;
  if (override === undefined) return base;
  return [base, override];
}
