import { context, signal, split, Text, View, type JSX, type ViewRef } from "nsh";
import {
  Radio as BaseRadio,
  RadioGroup as BaseRadioGroup,
  type RadioGroupProps as BaseRadioGroupProps,
  type RadioProps as BaseRadioProps,
} from "nsh/base";
import { cn } from "../cn";
import { resolveFieldControl } from "../internal/field";

export type RadioGroupOrientation = "horizontal" | "vertical";

export interface RadioGroupProps extends Omit<BaseRadioGroupProps, "axis"> {
  /** Controlled selected item value. */
  value?: string;
  /** Initial selected item value when used as an uncontrolled radio group. */
  defaultValue?: string;
  /** Callback fired when the selected value changes. */
  onValueChange?: (value: string) => void;
  /** Disables all items within the radio group. */
  disabled?: boolean;
  /** Marks the radio group as invalid, accenting item borders with destructive color. */
  invalid?: boolean;
  /** Layout direction and arrow-key navigation axis (defaults to `"vertical"`). */
  orientation?: RadioGroupOrientation;
}

export interface RadioGroupItemProps extends Omit<BaseRadioProps, "checked"> {
  /** Option value associated with this radio item. */
  value: string;
  /** Optional custom indicator element rendered inside the radio circle when checked. */
  indicator?: JSX.Element;
}

interface RadioGroupContextValue {
  value: () => string | undefined;
  disabled: () => boolean;
  invalid: () => boolean;
  describedBy: () => ViewRef | null | undefined;
  select: (value: string) => void;
}

const RadioGroupContext = context<RadioGroupContextValue>({
  value: () => undefined,
  disabled: () => false,
  invalid: () => false,
  describedBy: () => undefined,
  select: () => {},
});

const ITEM_ROOT_CLASSES = "group flex flex-row items-center gap-2 disabled:opacity-50";

const CIRCLE_CLASSES =
  "size-4 shrink-0 rounded-full border-2 border-border flex items-center justify-center text-foreground group-focus-visible:ring-2 group-focus-visible:ring-ring group-focus-visible:ring-offset-2";

/** Exclusive selection radio group wrapping `nsh/base` `RadioGroup` with value context and layout orientation. */
export function RadioGroup(props: RadioGroupProps) {
  const [own, rest] = split(props, [
    "value",
    "defaultValue",
    "onValueChange",
    "disabled",
    "invalid",
    "orientation",
    "accessibilityState",
    "accessibilityDescribedBy",
    "class",
    "children",
  ]);

  const field = resolveFieldControl(
    () => own.invalid,
    () => own.accessibilityDescribedBy,
  );

  const internalValue = signal<string | undefined>(own.defaultValue);
  const currentValue = () => (own.value !== undefined ? own.value : internalValue());
  const orientation: RadioGroupOrientation = own.orientation ?? "vertical";
  const isInvalid = () => Boolean(field.invalid());

  const select = (next: string) => {
    if (own.value === undefined) {
      internalValue.set(next);
    }
    own.onValueChange?.(next);
  };

  const layoutClass =
    orientation === "horizontal"
      ? "flex flex-row flex-wrap items-center gap-4"
      : "flex flex-col gap-2";

  return (
    <RadioGroupContext.Provider
      value={{
        value: currentValue,
        disabled: () => Boolean(own.disabled),
        invalid: isInvalid,
        describedBy: field.describedBy,
        select,
      }}
    >
      <BaseRadioGroup
        {...rest}
        axis={orientation}
        accessibilityState={
          field.invalid() !== undefined
            ? { invalid: field.invalid(), ...own.accessibilityState }
            : own.accessibilityState
        }
        accessibilityDescribedBy={field.describedBy()}
        class={cn(layoutClass, own.class)}
      >
        {own.children}
      </BaseRadioGroup>
    </RadioGroupContext.Provider>
  );
}

/** Individual radio option inside `RadioGroup` with filled circular dot indicator and label slot. */
export function RadioGroupItem(props: RadioGroupItemProps) {
  const [own, rest] = split(props, [
    "value",
    "disabled",
    "indicator",
    "onChange",
    "accessibilityState",
    "accessibilityDescribedBy",
    "class",
    "children",
  ]);

  const ctx = RadioGroupContext();
  const isChecked = () => ctx.value() === own.value;
  const isDisabled = () => Boolean(own.disabled || ctx.disabled());
  const isInvalid = () => ctx.invalid();
  const describedBy = () =>
    own.accessibilityDescribedBy !== undefined ? own.accessibilityDescribedBy : ctx.describedBy();

  const handleChange = (event: { checked: boolean }) => {
    if (event.checked && !isDisabled()) {
      ctx.select(own.value);
    }
    own.onChange?.(event);
  };

  return (
    <BaseRadio
      {...rest}
      checked={isChecked()}
      disabled={isDisabled()}
      onChange={handleChange}
      accessibilityState={
        isInvalid() ? { ...own.accessibilityState, invalid: true } : own.accessibilityState
      }
      accessibilityDescribedBy={describedBy()}
      class={cn(ITEM_ROOT_CLASSES, own.class)}
    >
      <View class={cn(CIRCLE_CLASSES, isInvalid() && "border-destructive")}>
        {() =>
          isChecked() ? (own.indicator ?? <View class={cn("size-2 rounded-full", isInvalid() ? "bg-destructive" : "bg-foreground")} />) : null
        }
      </View>
      {typeof own.children === "string" || typeof own.children === "number" ? (
        <Text class="text-sm font-bold text-foreground">{own.children}</Text>
      ) : (
        own.children
      )}
    </BaseRadio>
  );
}
