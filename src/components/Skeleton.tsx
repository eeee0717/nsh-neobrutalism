import { split, View, type ViewProps } from "nsh";
import { cn } from "../cn";

export interface SkeletonProps extends ViewProps {}

/** Neobrutalist animated loading placeholder hidden from assistive technologies by default. */
export function Skeleton(props: SkeletonProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <View
      accessibilityElementsHidden={true}
      {...rest}
      class={cn(
        "animate-pulse rounded-(--radius) bg-secondary border-2 border-border",
        own.class,
      )}
    >
      {own.children}
    </View>
  );
}
