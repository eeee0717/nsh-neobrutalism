import type { StyleProp } from "nsh";

/** Merge a base style prop underneath an optional consumer override so later styles win. */
export function mergeStyleProps<T>(
  base: StyleProp<T>,
  override: StyleProp<T> | undefined,
): StyleProp<T> {
  if (base === undefined) return override;
  if (override === undefined) return base;
  return [base, override];
}
