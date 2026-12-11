import { split } from "nsh";
import { Input as BaseInput, type InputProps as BaseInputProps } from "nsh/base";
import { cn } from "../cn";
import { ButtonGroupContext, joinedButtonClasses } from "../internal/button-group";
import { resolveFieldControl } from "../internal/field";

export interface InputProps extends Omit<BaseInputProps, "multiline"> {
  /** Applies destructive border styling and marks the input invalid for assistive technologies. */
  invalid?: boolean;
}

const INPUT_BASE_CLASSES =
  "h-10 w-full rounded-(--radius) border-2 border-border bg-secondary px-3 py-2 text-sm text-foreground placeholder:text-foreground/50 selection:bg-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50";

/** Neobrutalist single-line text input wrapping `nsh/base` `Input`. */
export function Input(props: InputProps) {
  const [own, rest] = split(props, [
    "invalid",
    "disabled",
    "readonly",
    "class",
    "accessibilityState",
    "accessibilityDescribedBy",
  ]);
  const field = resolveFieldControl(
    () => own.invalid,
    () => own.accessibilityDescribedBy,
  );
  const group = ButtonGroupContext();

  return (
    <BaseInput
      role="textbox"
      {...rest}
      disabled={own.disabled}
      readonly={own.readonly || own.disabled}
      accessibilityState={
        field.invalid() !== undefined
          ? { invalid: field.invalid(), ...own.accessibilityState }
          : own.accessibilityState
      }
      accessibilityDescribedBy={field.describedBy()}
      class={cn(
        INPUT_BASE_CLASSES,
        group.inGroup() && cn(
          joinedButtonClasses(group.orientation()),
          group.orientation() === "horizontal" && "w-auto flex-1 min-w-0",
        ),
        field.invalid() && "border-destructive",
        own.class,
      )}
    />
  );
}
