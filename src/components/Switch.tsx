import { signal, split, Text, type ViewStyle } from "nsh";
import { Switch as BaseSwitch, type SwitchProps as BaseSwitchProps } from "nsh/base";
import { cn } from "../cn";
import { resolveFieldControl } from "../internal/field";
import { mergeStyleProps } from "../internal/style";

export type SwitchSize = "default" | "sm";

export interface SwitchProps extends BaseSwitchProps {
  /** Initial checked state when used as an uncontrolled switch. */
  defaultChecked?: boolean;
  /** Track and thumb size variant (`"default"` or `"sm"`). */
  size?: SwitchSize;
  /** Marks the switch as invalid, accenting the track border with destructive color. */
  invalid?: boolean;
}

const ROOT_CLASSES = "group flex flex-row items-center gap-2 disabled:opacity-50";

const TRACK_BASE_CLASSES =
  "flex flex-row items-center rounded-full border-2 border-border bg-secondary p-0.5 checked:bg-primary group-focus-visible:ring-2 group-focus-visible:ring-ring group-focus-visible:ring-offset-2";

const TRACK_SIZE_CLASSES: Record<SwitchSize, string> = {
  default: "h-6 w-11",
  sm: "h-5 w-9",
};

const THUMB_BASE_CLASSES = "rounded-full border-2 border-border bg-secondary";

const THUMB_SIZE_CLASSES: Record<SwitchSize, string> = {
  default: "size-4 checked:translate-x-5 rtl:checked:-translate-x-5",
  sm: "size-3 checked:translate-x-4 rtl:checked:-translate-x-4",
};

// Scope transition strictly to `transform` so track background updates snap on palette switches.
const THUMB_TRANSITION_STYLE: ViewStyle = {
  transitionProperty: "transform",
  transitionDuration: 150,
};

/** Neobrutalist toggle switch wrapping `nsh/base` `Switch` with controlled/uncontrolled state and size variants. */
export function Switch(props: SwitchProps) {
  const [own, rest] = split(props, [
    "checked",
    "defaultChecked",
    "size",
    "invalid",
    "onChange",
    "trackClass",
    "thumbClass",
    "thumbStyle",
    "accessibilityState",
    "accessibilityDescribedBy",
    "class",
    "children",
  ]);
  const field = resolveFieldControl(
    () => own.invalid,
    () => own.accessibilityDescribedBy,
  );

  const internalChecked = signal(own.defaultChecked ?? false);
  const isChecked = () => (own.checked !== undefined ? own.checked : internalChecked());
  const size = () => own.size ?? "default";

  const handleChange = (event: { checked: boolean }) => {
    if (own.checked === undefined) {
      internalChecked.set(event.checked);
    }
    own.onChange?.(event);
  };

  return (
    <BaseSwitch
      {...rest}
      checked={isChecked()}
      onChange={handleChange}
      accessibilityState={
        field.invalid() !== undefined
          ? { invalid: field.invalid(), ...own.accessibilityState }
          : own.accessibilityState
      }
      accessibilityDescribedBy={field.describedBy()}
      class={cn(ROOT_CLASSES, own.class)}
      trackClass={cn(
        TRACK_BASE_CLASSES,
        TRACK_SIZE_CLASSES[size()],
        field.invalid() && "border-destructive",
        own.trackClass,
      )}
      thumbClass={cn(THUMB_BASE_CLASSES, THUMB_SIZE_CLASSES[size()], own.thumbClass)}
      thumbStyle={mergeStyleProps(THUMB_TRANSITION_STYLE, own.thumbStyle)}
    >
      {typeof own.children === "string" || typeof own.children === "number" ? (
        <Text class="text-sm font-medium text-foreground">{own.children}</Text>
      ) : (
        own.children
      )}
    </BaseSwitch>
  );
}
