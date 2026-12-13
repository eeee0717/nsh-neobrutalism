import { signal, split, Text, type JSX } from "nsh";
import { Checkbox as BaseCheckbox, type CheckboxProps as BaseCheckboxProps } from "nsh/base";
import { Icon } from "nsh-icon";
import { Check, Minus } from "nsh-icon-lucide";
import { cn } from "../cn";
import { resolveFieldControl } from "../internal/field";

export interface CheckboxProps extends BaseCheckboxProps {
  /** Initial checked state when used as an uncontrolled checkbox. */
  defaultChecked?: boolean;
  /** Optional Chrome Icon override rendered when checked (defaults to Lucide `Check`). */
  checkIcon?: JSX.Element;
  /** Optional Chrome Icon override rendered when indeterminate (defaults to Lucide `Minus`). */
  indeterminateIcon?: JSX.Element;
}

const ROOT_CLASSES = "group flex flex-row items-center gap-2 disabled:opacity-50";

const BOX_CLASSES =
  "size-4 shrink-0 flex items-center justify-center outline-2 outline-border bg-transparent text-primary-foreground checked:bg-primary indeterminate:bg-primary group-focus-visible:outline-transparent group-focus-visible:ring-2 group-focus-visible:ring-ring group-focus-visible:ring-offset-2";

/** Neobrutalist checkbox wrapping `nsh/base` `Checkbox` with controlled/uncontrolled support and Lucide Chrome Icons. */
export function Checkbox(props: CheckboxProps) {
  const [own, rest] = split(props, [
    "checked",
    "defaultChecked",
    "indeterminate",
    "invalid",
    "accessibilityDescribedBy",
    "onChange",
    "indicator",
    "checkIcon",
    "indeterminateIcon",
    "indicatorClass",
    "class",
    "children",
  ]);
  const field = resolveFieldControl(
    () => own.invalid,
    () => own.accessibilityDescribedBy,
  );

  const internalChecked = signal(own.defaultChecked ?? false);
  const isChecked = () => (own.checked !== undefined ? own.checked : internalChecked());

  const handleChange = (event: { checked: boolean }) => {
    if (own.checked === undefined) {
      internalChecked.set(event.checked);
    }
    own.onChange?.(event);
  };

  const renderIndicator = () => {
    if (own.indicator !== undefined) {
      return own.indicator;
    }
    return () => {
      if (own.indeterminate) {
        return own.indeterminateIcon ?? <Icon icon={Minus} size={16} />;
      }
      if (isChecked()) {
        return own.checkIcon ?? <Icon icon={Check} size={16} />;
      }
      return null;
    };
  };

  return (
    <BaseCheckbox
      {...rest}
      checked={isChecked()}
      indeterminate={own.indeterminate}
      invalid={field.invalid()}
      accessibilityDescribedBy={field.describedBy()}
      onChange={handleChange}
      class={cn(ROOT_CLASSES, own.class)}
      indicatorClass={cn(BOX_CLASSES, field.invalid() && "outline-destructive", own.indicatorClass)}
      indicator={renderIndicator()}
    >
      {typeof own.children === "string" || typeof own.children === "number" ? (
        <Text class="text-sm font-medium text-foreground">{own.children}</Text>
      ) : (
        own.children
      )}
    </BaseCheckbox>
  );
}
