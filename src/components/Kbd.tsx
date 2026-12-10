import { split, View, type ViewProps } from "nsh";
import { cn } from "../cn";
import { wrapPrimitiveTextChildren } from "../internal/children";

export type KbdVariant = "default" | "inverted";

export interface KbdProps extends ViewProps {
  /** Visual surface contrast variant. Defaults to `"default"`. */
  variant?: KbdVariant;
}

export interface KbdGroupProps extends ViewProps {}

const VARIANT_CLASSES: Record<KbdVariant, string> = {
  default: "bg-secondary text-foreground",
  inverted: "bg-foreground text-background",
};

const TEXT_CLASSES = "font-mono text-xs font-bold leading-none";

/** Accessible keyboard shortcut badge (`role="keyboardkey"`) with `default` and `inverted` variants. */
export function Kbd(props: KbdProps) {
  const [own, rest] = split(props, ["variant", "class", "children"]);
  const variant = own.variant ?? "default";

  return (
    <View
      role="keyboardkey"
      {...rest}
      class={cn(
        "flex flex-row items-center justify-center gap-1 h-6 min-w-6 px-1.5 rounded-(--radius) border-2 border-border",
        VARIANT_CLASSES[variant],
        own.class,
      )}
    >
      {wrapPrimitiveTextChildren(own.children, TEXT_CLASSES)}
    </View>
  );
}

/** Horizontal grouping container for multiple `Kbd` shortcut badges (respects native RTL). */
export function KbdGroup(props: KbdGroupProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <View
      {...rest}
      class={cn("flex flex-row flex-wrap max-w-full items-center gap-1", own.class)}
    >
      {own.children}
    </View>
  );
}
