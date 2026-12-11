import { split, Text, type TextProps } from "nsh";
import { cn } from "../cn";

/** Target handle that can receive programmatic focus when a `Label` is pressed. */
export interface LabelTarget {
  focus?: () => void;
}

export interface LabelProps extends Omit<TextProps, "onPress"> {
  /** Dims the label and disables press-to-focus forwarding. */
  disabled?: boolean;
  /** Optional press handler invoked when the label is pressed. */
  onPress?: () => void;
  /** Optional ref object or lazy getter whose `.focus()` is called when the label is pressed. */
  targetRef?: LabelTarget | (() => LabelTarget | undefined);
}

/** Neobrutalist form label with explicit `disabled` styling and optional press-to-focus forwarding. */
export function Label(props: LabelProps) {
  const [own, rest] = split(props, [
    "disabled",
    "onPress",
    "targetRef",
    "class",
    "children",
  ]);

  const handlePress = () => {
    if (own.disabled) {
      return;
    }
    own.onPress?.();
    const target = typeof own.targetRef === "function" ? own.targetRef() : own.targetRef;
    target?.focus?.();
  };

  return (
    <Text
      focusable={false}
      {...rest}
      disabled={own.disabled}
      onPress={own.onPress !== undefined || own.targetRef !== undefined ? handlePress : undefined}
      class={cn(
        "text-sm font-bold leading-none text-foreground disabled:opacity-70 disabled:cursor-not-allowed",
        (own.onPress !== undefined || own.targetRef !== undefined) && "cursor-pointer",
        own.class,
      )}
    >
      {own.children}
    </Text>
  );
}
