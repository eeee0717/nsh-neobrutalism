import { context, signal, split, type ViewStyle } from "nsh";
import {
  Toggle as BaseToggle,
  ToggleGroup as BaseToggleGroup,
  type Axis,
  type ToggleGroupProps as BaseToggleGroupProps,
  type ToggleProps as BaseToggleProps,
} from "nsh/base";
import { cn } from "../cn";
import { wrapPrimitiveTextChildren } from "../internal/children";
import { mergeStyleProps, PRESS_TRANSITION_STYLE } from "../internal/style";
import { TOGGLE_TEXT_CLASSES } from "../internal/toggle";
import { toggleVariants, type ToggleSize, type ToggleVariant } from "./Toggle";

export type ToggleGroupType = "single" | "multiple";
export type ToggleGroupOrientation = "horizontal" | "vertical";
export type ToggleGroupValue = string | string[];

interface ToggleGroupSharedProps extends Omit<BaseToggleGroupProps, "axis"> {
  /** Visual variant propagated to `ToggleGroupItem`s unless overridden per item. @default "default" */
  variant?: ToggleVariant;
  /** Size preset propagated to `ToggleGroupItem`s unless overridden per item. @default "default" */
  size?: ToggleSize;
  /**
   * Gap in points between items (`0` joins items inside a single bordered Neobrutalism bar;
   * positive values space items out with individual borders and shadows).
   * @default 0
   */
  spacing?: number;
  /**
   * Layout direction and arrow-key roving focus axis (`"horizontal"` or `"vertical"`).
   * @default "horizontal"
   */
  orientation?: ToggleGroupOrientation;
  /** Alias for `orientation` matching `nsh/base` `ToggleGroup` (`null` enables both arrow pairs). */
  axis?: Axis | null;
  /** Disables every item within the group. */
  disabled?: boolean;
}

export interface ToggleGroupSingleProps extends ToggleGroupSharedProps {
  /** Single-item selection mode (`""` when no item is selected). */
  type?: "single";
  /** Controlled selected value (`""` or `null` for none). */
  value?: string | null;
  /** Initial selected value for uncontrolled single-selection mode. */
  defaultValue?: string;
  /** Called with the next selected value (`""` when the active item is toggled off). */
  onValueChange?: (value: string) => void;
}

export interface ToggleGroupMultipleProps extends ToggleGroupSharedProps {
  /** Multi-item selection mode. */
  type: "multiple";
  /** Controlled array of selected values. */
  value?: string[];
  /** Initial selected values for uncontrolled multi-selection mode. */
  defaultValue?: string[];
  /** Called with the next array of selected values. */
  onValueChange?: (value: string[]) => void;
}

export type ToggleGroupProps = ToggleGroupSingleProps | ToggleGroupMultipleProps;

export interface ToggleGroupItemProps extends Omit<BaseToggleProps, "pressed"> {
  /** Unique value identifying this toggle item within the enclosing `ToggleGroup`. */
  value: string;
  /** Optional visual style variant override for this item. */
  variant?: ToggleVariant;
  /** Optional size preset override for this item. */
  size?: ToggleSize;
}

interface ToggleGroupContextValue {
  variant: () => ToggleVariant;
  size: () => ToggleSize;
  spacing: () => number;
  disabled: () => boolean;
  inGroup: () => boolean;
  isPressed: (value: string) => boolean;
  toggleValue: (value: string, nextPressed: boolean) => void;
}

const ToggleGroupContext = context<ToggleGroupContextValue>({
  variant: () => "default",
  size: () => "default",
  spacing: () => 0,
  disabled: () => false,
  inGroup: () => false,
  isPressed: () => false,
  toggleValue: () => {},
});

const JOINED_GROUP_CLASSES =
  "flex self-start items-stretch border-2 border-border rounded-(--radius) bg-secondary overflow-hidden";

const JOINED_ITEM_CLASSES =
  "border-0 rounded-none shadow-none hover:translate-x-0 hover:translate-y-0 hover:shadow-none active:translate-x-0 active:translate-y-0 active:shadow-none aria-pressed:translate-x-0 aria-pressed:translate-y-0 aria-pressed:shadow-none";

/**
 * Neobrutalist toggle toolbar wrapping `nsh/base` `ToggleGroup` with `single` / `multiple`
 * selection state, controlled (`value`) and uncontrolled (`defaultValue`) modes,
 * `spacing`, `orientation`, group `disabled`, and WAI-ARIA toolbar roving keyboard focus.
 */
export function ToggleGroup(props: ToggleGroupProps) {
  const [own, rest] = split(props, [
    "type",
    "value",
    "defaultValue",
    "onValueChange",
    "variant",
    "size",
    "spacing",
    "orientation",
    "axis",
    "disabled",
    "class",
    "style",
    "children",
  ]);

  const internalSingle = signal<string>(
    typeof own.defaultValue === "string" ? own.defaultValue : "",
  );
  const internalMultiple = signal<string[]>(
    Array.isArray(own.defaultValue) ? own.defaultValue : [],
  );

  const isMultiple = () => own.type === "multiple";
  const variant = (): ToggleVariant => own.variant ?? "default";
  const size = (): ToggleSize => own.size ?? "default";
  const spacing = (): number => Math.max(0, own.spacing ?? 0);

  const resolvedAxis: Axis | null =
    own.orientation !== undefined
      ? own.orientation
      : own.axis !== undefined
        ? own.axis
        : "horizontal";
  const isVertical = resolvedAxis === "vertical";

  const currentSingle = (): string => {
    if (own.value !== undefined) {
      return typeof own.value === "string" ? own.value : "";
    }
    return internalSingle();
  };

  const currentMultiple = (): string[] => {
    if (own.value !== undefined) {
      return Array.isArray(own.value) ? own.value : [];
    }
    return internalMultiple();
  };

  const isPressed = (itemValue: string): boolean => {
    if (isMultiple()) {
      return currentMultiple().includes(itemValue);
    }
    return itemValue !== "" && currentSingle() === itemValue;
  };

  const toggleValue = (itemValue: string, nextPressed: boolean): void => {
    if (isMultiple()) {
      const prev = currentMultiple();
      const next = nextPressed
        ? prev.includes(itemValue)
          ? prev
          : [...prev, itemValue]
        : prev.filter((v) => v !== itemValue);
      if (own.value === undefined) {
        internalMultiple.set(next);
      }
      (own.onValueChange as ((value: string[]) => void) | undefined)?.(next);
      return;
    }

    const next = nextPressed ? itemValue : "";
    if (own.value === undefined) {
      internalSingle.set(next);
    }
    (own.onValueChange as ((value: string) => void) | undefined)?.(next);
  };

  const gapStyle = (): ViewStyle | undefined =>
    spacing() > 0 ? { gap: spacing() } : undefined;

  return (
    <ToggleGroupContext.Provider
      value={{
        variant,
        size,
        spacing,
        disabled: () => Boolean(own.disabled),
        inGroup: () => true,
        isPressed,
        toggleValue,
      }}
    >
      <BaseToggleGroup
        {...rest}
        axis={resolvedAxis}
        disabled={own.disabled}
        style={mergeStyleProps(gapStyle(), own.style)}
        class={cn(
          spacing() === 0
            ? [
                JOINED_GROUP_CLASSES,
                variant() === "outline" && "shadow-[4px_4px_0_0_var(--border)]",
                isVertical ? "flex-col" : "flex-row",
              ]
            : ["flex self-start", isVertical ? "flex-col items-stretch" : "flex-row items-center"],
          own.class,
        )}
      >
        {own.children}
      </BaseToggleGroup>
    </ToggleGroupContext.Provider>
  );
}

/** Individual toggle item inside a `ToggleGroup`, styled via context and `toggleVariants`. */
export function ToggleGroupItem(props: ToggleGroupItemProps) {
  const [own, rest] = split(props, [
    "value",
    "variant",
    "size",
    "disabled",
    "onChange",
    "class",
    "style",
    "children",
  ]);

  const ctx = ToggleGroupContext();
  const isDisabled = () => Boolean(own.disabled || ctx.disabled());
  const isJoined = () => ctx.inGroup() && ctx.spacing() === 0;

  const handleChange = (event: { pressed: boolean }) => {
    if (isDisabled()) {
      return;
    }
    ctx.toggleValue(own.value, event.pressed);
    own.onChange?.(event);
  };

  return (
    <BaseToggle
      {...rest}
      pressed={ctx.isPressed(own.value)}
      disabled={isDisabled()}
      onChange={handleChange}
      style={mergeStyleProps(PRESS_TRANSITION_STYLE, own.style)}
      class={cn(
        toggleVariants({
          variant: own.variant ?? ctx.variant(),
          size: own.size ?? ctx.size(),
        }),
        isJoined() && JOINED_ITEM_CLASSES,
        own.class,
      )}
    >
      {wrapPrimitiveTextChildren(own.children, TOGGLE_TEXT_CLASSES)}
    </BaseToggle>
  );
}
