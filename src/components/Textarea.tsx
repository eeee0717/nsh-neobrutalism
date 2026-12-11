import { split } from "nsh";
import { Input as BaseInput, type InputProps as BaseInputProps } from "nsh/base";
import { cn } from "../cn";
import { resolveFieldControl } from "../internal/field";
import { mergeStyleProps } from "../internal/style";

export interface TextareaProps extends Omit<BaseInputProps, "multiline"> {
  /** Minimum height in points, applied via `LayoutStyle.minHeight`. */
  minHeight?: number;
  /** Applies destructive border styling and marks the field invalid for assistive technologies. */
  invalid?: boolean;
}

const TEXTAREA_BASE_CLASSES =
  "h-20 min-h-20 w-full rounded-(--radius) border-2 border-border bg-secondary px-3 py-2 text-sm text-foreground placeholder:text-foreground/50 selection:bg-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50";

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
    "accessibilityDescribedBy",
  ]);
  const field = resolveFieldControl(
    () => own.invalid,
    () => own.accessibilityDescribedBy,
  );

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
        field.invalid() !== undefined
          ? { invalid: field.invalid(), ...own.accessibilityState }
          : own.accessibilityState
      }
      accessibilityDescribedBy={field.describedBy()}
      class={cn(
        TEXTAREA_BASE_CLASSES,
        field.invalid() && "border-destructive",
        own.class,
      )}
    />
  );
}
