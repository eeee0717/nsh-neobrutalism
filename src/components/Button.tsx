import { split, Text } from "nsh";
import { Button as BaseButton, type ButtonProps as BaseButtonProps } from "nsh/base";
import { cn } from "../cn";
import { ButtonGroupContext } from "../internal/button-group";
import { mergeStyleProps, PRESS_TRANSITION_STYLE } from "../internal/style";

export type ButtonVariant = "default" | "noShadow" | "neutral" | "reverse";
export type ButtonSize =
  | "default"
  | "xs"
  | "sm"
  | "lg"
  | "icon"
  | "icon-xs"
  | "icon-sm"
  | "icon-lg";

export interface ButtonProps extends BaseButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  label?: string;
}

const BASE_CLASSES =
  "flex flex-row items-center justify-center rounded-(--radius) font-medium gap-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  default:
    "text-primary-foreground bg-primary border-2 border-border shadow-[4px_4px_0_0_var(--border)] hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-none active:translate-x-[4px] active:translate-y-[4px] active:shadow-none",
  noShadow: "text-primary-foreground bg-primary border-2 border-border",
  neutral:
    "bg-secondary text-foreground border-2 border-border shadow-[4px_4px_0_0_var(--border)] hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-none active:translate-x-[4px] active:translate-y-[4px] active:shadow-none",
  reverse:
    "text-primary-foreground bg-primary border-2 border-border hover:-translate-x-[4px] hover:-translate-y-[4px] hover:shadow-[4px_4px_0_0_var(--border)] active:-translate-x-[4px] active:-translate-y-[4px] active:shadow-[4px_4px_0_0_var(--border)]",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  default: "h-10 px-4 py-2 text-sm",
  xs: "h-8 gap-1.5 px-2.5 text-xs",
  sm: "h-9 px-3 text-sm",
  lg: "h-11 px-8 text-sm",
  icon: "size-10",
  "icon-xs": "size-8",
  "icon-sm": "size-9",
  "icon-lg": "size-11",
};

/** Compute Neobrutalism button Tailwind classes for a given variant and size. */
export function buttonVariants(options?: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  class?: string;
}): string {
  const variant = options?.variant ?? "default";
  const size = options?.size ?? "default";
  return cn(BASE_CLASSES, VARIANT_CLASSES[variant], SIZE_CLASSES[size], options?.class);
}

/** Neobrutalist pressable button ported from `ekmas/neobrutalism-components` over `nsh/base`. */
export function Button(props: ButtonProps) {
  const [own, rest] = split(props, ["variant", "size", "label", "class", "style", "children"]);
  const groupCtx = ButtonGroupContext();

  return (
    <BaseButton
      {...rest}
      style={mergeStyleProps(PRESS_TRANSITION_STYLE, own.style)}
      class={cn(
        buttonVariants({
          variant: own.variant,
          size: own.size,
        }),
        groupCtx.inGroup() &&
          "border-0 rounded-none shadow-none hover:translate-x-0 hover:translate-y-0 hover:shadow-none active:translate-x-0 active:translate-y-0 active:shadow-none hover:opacity-90 active:opacity-80",
        own.class,
      )}
    >
      {own.label !== undefined ? <Text>{own.label}</Text> : own.children}
    </BaseButton>
  );
}
