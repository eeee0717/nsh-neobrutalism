import { split } from "nsh";
import { Input as BaseInput, type InputProps as BaseInputProps } from "nsh/base";
import { cn } from "../cn";
import { mergeStyleProps } from "../internal/style";

export interface TextareaProps extends Omit<BaseInputProps, "multiline"> {
  /** Minimum height in points, applied via `LayoutStyle.minHeight`. */
  minHeight?: number;
  /** Applies destructive border styling and marks the field invalid for assistive technologies. */
  invalid?: boolean;
}

const TEXTAREA_BASE_CLASSES =
  "min-h-20 w-full rounded-(--radius) border-2 border-border bg-secondary px-3 py-2 text-sm text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50";

/** Neobrutalist multi-line text area wrapping multiline `nsh/base` `Input`. */
export function Textarea(props: TextareaProps) {
  const [own, rest] = split(props, [
    "invalid",
    "minHeight",
    "disabled",
    "readonly",
    "class",
    "style",
    "accessibilityState",
  ]);

  return (
    <BaseInput
      role="textbox"
      {...rest}
      multiline={true}
      disabled={own.disabled}
      readonly={own.readonly || own.disabled}
      style={
        own.minHeight !== undefined
          ? mergeStyleProps({ minHeight: own.minHeight }, own.style)
          : own.style
      }
      accessibilityState={
        own.invalid !== undefined
          ? { invalid: own.invalid, ...own.accessibilityState }
          : own.accessibilityState
      }
      class={cn(
        TEXTAREA_BASE_CLASSES,
        own.invalid && "border-destructive",
        own.class,
      )}
    />
  );
}
