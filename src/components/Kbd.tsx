import { split, Text, View, type JSX, type ViewProps } from "nsh";
import { cn } from "../cn";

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

function renderKbdChildren(children: JSX.Element): JSX.Element {
  if (typeof children === "string" || typeof children === "number") {
    return <Text class={TEXT_CLASSES}>{String(children)}</Text>;
  }
  if (Array.isArray(children)) {
    return children.map((child) => renderKbdChildren(child));
  }
  if (typeof children === "function") {
    return () => renderKbdChildren((children as () => JSX.Element)());
  }
  return children;
}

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
      {renderKbdChildren(own.children)}
    </View>
  );
}

/** Horizontal grouping container for multiple `Kbd` shortcut badges (respects native RTL). */
export function KbdGroup(props: KbdGroupProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <View
      {...rest}
      class={cn("flex flex-row items-center gap-1", own.class)}
    >
      {own.children}
    </View>
  );
}
