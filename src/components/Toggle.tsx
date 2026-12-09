import { signal, split } from "nsh";
import { Toggle as BaseToggle, type ToggleProps as BaseToggleProps } from "nsh/base";
import { cn } from "../cn";
import { wrapPrimitiveTextChildren } from "../internal/children";
import { mergeStyleProps, PRESS_TRANSITION_STYLE } from "../internal/style";
import { TOGGLE_TEXT_CLASSES } from "../internal/toggle";

export type ToggleVariant = "default" | "outline";
export type ToggleSize = "default" | "sm" | "lg";

export interface ToggleProps extends BaseToggleProps {
  /**
   * Visual style variant (`"default"` transparent until hovered/pressed, or
   * `"outline"` Neobrutalist bordered button with `4px` hard shadow).
   * @default "default"
   */
  variant?: ToggleVariant;
  /** Button size preset (`"default"`, `"sm"`, or `"lg"`). @default "default" */
  size?: ToggleSize;
  /** Initial pressed state when used as an uncontrolled toggle. */
  defaultPressed?: boolean;
}

const BASE_CLASSES =
  "group flex flex-row items-center justify-center gap-2 rounded-(--radius) border-2 text-sm font-medium text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50";

const VARIANT_CLASSES: Record<ToggleVariant, string> = {
  default:
    "border-transparent bg-transparent hover:border-border hover:bg-secondary aria-pressed:border-border aria-pressed:bg-primary aria-pressed:text-primary-foreground",
  outline:
    "border-border bg-secondary shadow-[4px_4px_0_0_var(--border)] hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-none active:translate-x-[4px] active:translate-y-[4px] active:shadow-none aria-pressed:border-border aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:translate-x-[4px] aria-pressed:translate-y-[4px] aria-pressed:shadow-none",
};

const SIZE_CLASSES: Record<ToggleSize, string> = {
  default: "h-10 min-w-10 px-3",
  sm: "h-9 min-w-9 px-2.5",
  lg: "h-11 min-w-11 px-5",
};

/** Compute Neobrutalism `Toggle` Tailwind classes for a given variant and size. */
export function toggleVariants(options?: {
  variant?: ToggleVariant;
  size?: ToggleSize;
  class?: string;
}): string {
  const variant = options?.variant ?? "default";
  const size = options?.size ?? "default";
  return cn(BASE_CLASSES, VARIANT_CLASSES[variant], SIZE_CLASSES[size], options?.class);
}

/**
 * Neobrutalist two-state toggle button wrapping `nsh/base` `Toggle` with
 * controlled (`pressed` + `onChange`) and uncontrolled (`defaultPressed`) state,
 * `default`/`outline` variants, and `sm`/`default`/`lg` sizes.
 */
export function Toggle(props: ToggleProps) {
  const [own, rest] = split(props, [
    "variant",
    "size",
    "pressed",
    "defaultPressed",
    "onChange",
    "class",
    "style",
    "children",
  ]);

  const internalPressed = signal(own.defaultPressed ?? false);
  const isPressed = () => (own.pressed !== undefined ? own.pressed : internalPressed());

  const handleChange = (event: { pressed: boolean }) => {
    if (own.pressed === undefined) {
      internalPressed.set(event.pressed);
    }
    own.onChange?.(event);
  };

  return (
    <BaseToggle
      {...rest}
      pressed={isPressed()}
      onChange={handleChange}
      style={mergeStyleProps(PRESS_TRANSITION_STYLE, own.style)}
      class={toggleVariants({
        variant: own.variant,
        size: own.size,
        class: own.class,
      })}
    >
      {wrapPrimitiveTextChildren(own.children, TOGGLE_TEXT_CLASSES)}
    </BaseToggle>
  );
}
