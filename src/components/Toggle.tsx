import { signal, split } from "nsh";
import { Toggle as BaseToggle, type ToggleProps as BaseToggleProps } from "nsh/base";
import { cn } from "../cn";
import { wrapPrimitiveTextChildren } from "../internal/children";
import { mergeStyleProps, useSelectionFill } from "../internal/style";
import { TOGGLE_TEXT_CLASSES } from "../internal/toggle";

export type ToggleVariant = "default" | "outline";
export type ToggleSize = "default" | "sm" | "lg";

export interface ToggleProps extends BaseToggleProps {
  /**
   * Visual preset. Both presets share the same two-state surface.
   * @default "default"
   */
  variant?: ToggleVariant;
  /** Button size preset (`"default"`, `"sm"`, or `"lg"`). @default "default" */
  size?: ToggleSize;
  /** Initial pressed state when used as an uncontrolled toggle. */
  defaultPressed?: boolean;
}

const BASE_CLASSES =
  "group flex flex-row items-center justify-center gap-1 rounded-(--radius) border-2 border-border bg-secondary text-sm font-bold text-foreground aria-pressed:bg-primary aria-pressed:text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50";

const SIZE_CLASSES: Record<ToggleSize, string> = {
  default: "h-10 min-w-10 px-3",
  sm: "h-9 min-w-9 px-2.5",
  lg: "h-11 min-w-11 px-4",
};

/** Compute Neobrutalism `Toggle` Tailwind classes for a given variant and size. */
export function toggleVariants(options?: {
  variant?: ToggleVariant;
  size?: ToggleSize;
  class?: string;
}): string {
  const size = options?.size ?? "default";
  return cn(BASE_CLASSES, SIZE_CLASSES[size], options?.class);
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
  const fill = useSelectionFill(isPressed, () => !own.class?.includes("bg-") && rest.pressedStyle === undefined);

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
      style={mergeStyleProps(fill(), own.style)}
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
