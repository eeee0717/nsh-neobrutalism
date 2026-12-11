import { split, View, type JSX, type ViewProps } from "nsh";
import { Icon } from "nsh-icon";
import { LoaderCircle } from "nsh-icon-lucide";
import { cn } from "../cn";

export type SpinnerSize = "xs" | "sm" | "default" | "md" | "lg";

export interface SpinnerProps extends Omit<ViewProps, "children"> {
  /** Spinner size preset (`"xs"` = 12px, `"sm"` and `"default"` = 16px, `"md"` = 24px, `"lg"` = 32px). */
  size?: SpinnerSize;
  /** Optional Chrome Icon override rendered inside the spinner host (defaults to spinning Lucide `LoaderCircle`). */
  icon?: JSX.Element;
}

const BASE_CLASSES = "flex shrink-0 items-center justify-center";

const SIZE_CLASSES: Record<SpinnerSize, string> = {
  xs: "size-3",
  sm: "size-4",
  default: "size-4",
  md: "size-6",
  lg: "size-8",
};

const ICON_SIZES: Record<SpinnerSize, number> = {
  xs: 12,
  sm: 16,
  default: 16,
  md: 24,
  lg: 32,
};

/** Compute Neobrutalism `Spinner` Tailwind classes for a given size. */
export function spinnerVariants(options?: {
  size?: SpinnerSize;
  class?: string;
}): string {
  const size = options?.size ?? "default";
  return cn(BASE_CLASSES, SIZE_CLASSES[size], options?.class);
}

/** Neobrutalist loading spinner wrapping `nsh-icon`'s animated `LoaderCircle` with `progressbar` semantics. */
export function Spinner(props: SpinnerProps) {
  const [own, rest] = split(props, [
    "size",
    "icon",
    "role",
    "accessibilityLabel",
    "accessibilityState",
    "class",
  ]);

  const resolvedSize = (): SpinnerSize => own.size ?? "default";

  return (
    <View
      {...rest}
      role={own.role ?? "progressbar"}
      accessibilityLabel={own.accessibilityLabel ?? "Loading"}
      accessibilityState={{ busy: true, ...own.accessibilityState }}
      class={spinnerVariants({ size: resolvedSize(), class: own.class })}
    >
      {own.icon !== undefined ? (
        own.icon
      ) : (
        <Icon
          icon={LoaderCircle}
          size={ICON_SIZES[resolvedSize()]}
          class="animate-spin"
        />
      )}
    </View>
  );
}
