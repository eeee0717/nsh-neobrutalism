import { split, View, type ViewProps } from "nsh";
import { cn } from "../cn";
import {
  ButtonGroupContext,
  type ButtonGroupOrientation,
} from "../internal/button-group";
import { wrapPrimitiveTextChildren } from "../internal/children";

export type { ButtonGroupOrientation };

export interface ButtonGroupProps extends ViewProps {
  /**
   * Layout direction of the grouped controls (`"horizontal"` or `"vertical"`).
   * @default "horizontal"
   */
  orientation?: ButtonGroupOrientation;
}

export interface ButtonGroupSeparatorProps extends ViewProps {
  /**
   * Line axis of the separator (`"vertical"` or `"horizontal"`).
   * Defaults to perpendicular to the enclosing `ButtonGroup`'s orientation.
   */
  orientation?: ButtonGroupOrientation;
}

export interface ButtonGroupTextProps extends ViewProps {}

const GROUP_BASE_CLASSES =
  "flex self-start items-stretch border-2 border-border rounded-(--radius) bg-secondary shadow-[4px_4px_0_0_var(--border)] overflow-hidden";

/** Compute Neobrutalism `ButtonGroup` Tailwind classes for a given orientation. */
export function buttonGroupVariants(options?: {
  orientation?: ButtonGroupOrientation;
  class?: string;
}): string {
  const orientation = options?.orientation ?? "horizontal";
  return cn(
    GROUP_BASE_CLASSES,
    orientation === "vertical" ? "flex-col" : "flex-row",
    options?.class,
  );
}

/**
 * Neobrutalist button group container framing related actions and labels with
 * `2px` border, `4px` hard shadow, and `context()` propagation to sub-components.
 */
export function ButtonGroup(props: ButtonGroupProps) {
  const [own, rest] = split(props, ["orientation", "role", "class", "children"]);
  const parentCtx = ButtonGroupContext();
  const orientation = (): ButtonGroupOrientation => own.orientation ?? "horizontal";

  return (
    <ButtonGroupContext.Provider value={{ orientation, inGroup: () => true }}>
      <View
        role={own.role ?? "group"}
        {...rest}
        class={cn(
          buttonGroupVariants({ orientation: orientation() }),
          parentCtx.inGroup() && "border-0 rounded-none shadow-none",
          own.class,
        )}
      >
        {own.children}
      </View>
    </ButtonGroupContext.Provider>
  );
}

/** Crisp `2px` `bg-border` divider oriented perpendicular to its enclosing `ButtonGroup`. */
export function ButtonGroupSeparator(props: ButtonGroupSeparatorProps) {
  const [own, rest] = split(props, [
    "orientation",
    "role",
    "accessibilityElementsHidden",
    "class",
  ]);
  const ctx = ButtonGroupContext();
  const resolvedOrientation = (): ButtonGroupOrientation => {
    if (own.orientation !== undefined) {
      return own.orientation;
    }
    return ctx.orientation() === "vertical" ? "horizontal" : "vertical";
  };

  return (
    <View
      role={own.role ?? "none"}
      accessibilityElementsHidden={own.accessibilityElementsHidden ?? true}
      {...rest}
      class={cn(
        "bg-border shrink-0 self-stretch",
        resolvedOrientation() === "vertical" ? "w-0.5" : "h-0.5",
        own.class,
      )}
    />
  );
}

const GROUP_TEXT_CHILD_CLASSES = "text-sm font-medium text-foreground leading-none";

/** Static label or addon segment inside a `ButtonGroup` (or standalone when outside a group). */
export function ButtonGroupText(props: ButtonGroupTextProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const ctx = ButtonGroupContext();

  return (
    <View
      {...rest}
      class={cn(
        "flex flex-row items-center justify-center gap-2 bg-secondary px-3 py-2 text-sm font-medium text-foreground",
        !ctx.inGroup() &&
          "rounded-(--radius) border-2 border-border shadow-[4px_4px_0_0_var(--border)]",
        own.class,
      )}
    >
      {wrapPrimitiveTextChildren(own.children, GROUP_TEXT_CHILD_CLASSES)}
    </View>
  );
}
