import { signal, split, View, type JSX, type ViewStyle } from "nsh";
import {
  Accordion as BaseAccordion,
  AccordionHeader as BaseAccordionHeader,
  AccordionItem as BaseAccordionItem,
  AccordionPanel as BaseAccordionPanel,
  AccordionTrigger as BaseAccordionTrigger,
  type AccordionItemProps as BaseAccordionItemProps,
  type AccordionPanelProps as BaseAccordionPanelProps,
  type AccordionProps as BaseAccordionProps,
  type AccordionTriggerProps as BaseAccordionTriggerProps,
} from "nsh/base";
import { Icon } from "nsh-icon";
import { ChevronDown } from "nsh-icon-lucide";
import { cn } from "../cn";
import { wrapPrimitiveTextChildren } from "../internal/children";

export type AccordionRevealSpring = NonNullable<BaseAccordionPanelProps["revealSpring"]>;

export interface AccordionProps extends BaseAccordionProps {
  /** Initial open item values for uncontrolled mode. */
  defaultValue?: string[];
  /** Called with the next open item values when a trigger is activated. */
  onValueChange?: (value: string[]) => void;
}

export interface AccordionItemProps extends BaseAccordionItemProps {}

export interface AccordionTriggerProps extends BaseAccordionTriggerProps {
  /** Heading level reported by the wrapping `AccordionHeader` for screen readers (default `3`). */
  headerLevel?: number;
  /** Optional Tailwind classes forwarded to the wrapping `AccordionHeader`. */
  headerClass?: string;
  /** Override the default rotating `ChevronDown` Chrome Icon. */
  icon?: JSX.Element;
}

export interface AccordionContentProps extends BaseAccordionPanelProps {}

const CHEVRON_TRANSITION_STYLE: ViewStyle = {
  transitionProperty: "transform",
  transitionDuration: 150,
};

/**
 * Stacked disclosure sections over `nsh/base` `Accordion` supporting single and `multiple`
 * expansion modes, controlled (`value`) and uncontrolled (`defaultValue`) state, and group `disabled`.
 *
 * Note: Underlying `nsh/base` `Accordion` intentionally uses Tab-only keyboard traversal
 * (`Tab` moves between triggers; `Space` and `Enter` toggle the focused trigger, with no
 * Up/Down/Home/End arrow bindings).
 */
export function Accordion(props: AccordionProps) {
  const [own, rest] = split(props, [
    "value",
    "defaultValue",
    "multiple",
    "disabled",
    "onValueChange",
    "onChange",
    "class",
    "children",
  ]);

  const internalValue = signal<string[]>(own.defaultValue ?? []);
  const currentValue = () => (own.value !== undefined ? own.value : internalValue());

  const handleChange = (event: { value: string[] }) => {
    if (own.value === undefined) {
      internalValue.set(event.value);
    }
    own.onValueChange?.(event.value);
    own.onChange?.(event);
  };

  return (
    <BaseAccordion
      {...rest}
      value={currentValue()}
      multiple={own.multiple}
      disabled={own.disabled}
      onChange={handleChange}
      class={cn("flex flex-col gap-3", own.class)}
    >
      {own.children}
    </BaseAccordion>
  );
}

/** Bordered Neobrutalist item section inside `Accordion` with `4px` hard offset shadow. */
export function AccordionItem(props: AccordionItemProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <BaseAccordionItem
      {...rest}
      class={cn(
        "flex flex-col border-2 border-border rounded-(--radius) shadow-[4px_4px_0_0_var(--border)] overflow-hidden",
        own.class,
      )}
    >
      {own.children}
    </BaseAccordionItem>
  );
}

/**
 * Interactive disclosure trigger wrapped automatically in `nsh/base` `AccordionHeader`
 * with a rotating `ChevronDown` Chrome Icon (overridable via `icon`).
 */
export function AccordionTrigger(props: AccordionTriggerProps) {
  const [own, rest] = split(props, [
    "headerLevel",
    "headerClass",
    "icon",
    "class",
    "children",
  ]);

  return (
    <BaseAccordionHeader level={own.headerLevel ?? 3} class={own.headerClass}>
      <BaseAccordionTrigger
        {...rest}
        class={cn(
          "group flex flex-row items-center justify-between gap-3 w-full bg-primary text-primary-foreground px-4 py-3 text-sm font-bold focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50",
          own.class,
        )}
      >
        <View class="flex-1">{wrapPrimitiveTextChildren(own.children, "")}</View>
        <View
          style={CHEVRON_TRANSITION_STYLE}
          class="shrink-0 group-aria-expanded:rotate-180"
        >
          {own.icon ?? <Icon icon={ChevronDown} size={16} />}
        </View>
      </BaseAccordionTrigger>
    </BaseAccordionHeader>
  );
}

/**
 * Disclosure panel wrapping `nsh/base` `AccordionPanel` (`reveal`, `revealSpring`, `keepMounted`).
 *
 * Padding and the top border are applied to an inner `<View>` so zero-height collapsed panels
 * never leak spacing or borders.
 */
export function AccordionContent(props: AccordionContentProps) {
  const [own, rest] = split(props, ["class", "classList", "style", "children"]);

  return (
    <BaseAccordionPanel {...rest}>
      <View
        style={own.style}
        classList={own.classList}
        class={cn(
          "border-t-2 border-border bg-secondary text-foreground px-4 py-3 text-sm",
          own.class,
        )}
      >
        {wrapPrimitiveTextChildren(own.children, "")}
      </View>
    </BaseAccordionPanel>
  );
}
