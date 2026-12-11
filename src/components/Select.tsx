import { computed, signal, split, Text, View, type JSX } from "nsh";
import {
  Select as BaseSelect,
  type SelectEntry,
  type SelectGroup,
  type SelectItem,
  type SelectProps as BaseSelectProps,
} from "nsh/base";
import { Icon } from "nsh-icon";
import { Check, ChevronDown, X } from "nsh-icon-lucide";
import { cn } from "../cn";
import { mergeStyleProps, POPUP_END_STYLE, popupStartStyle, popupTransitionStyle } from "../internal/style";
import { resolveFieldControl } from "../internal/field";

export type SelectSize = "default" | "sm";

export type { SelectEntry, SelectGroup, SelectItem };

export interface SelectProps extends BaseSelectProps {
  /** Trigger height preset (`"default"` = 40px, `"sm"` = 36px). */
  size?: SelectSize;
  /** Render destructive border styling and invalid accessibility state. */
  invalid?: boolean;
  /** Override the default `ChevronDown` Chrome Icon in the default trigger. */
  triggerIcon?: JSX.Element;
  /** Override the default `Check` Chrome Icon shown on the selected item row. */
  checkIcon?: JSX.Element;
}

const TRIGGER_SIZE_CLASSES: Record<SelectSize, string> = {
  default: "h-10 px-3 text-sm",
  sm: "h-9 px-2.5 text-sm",
};

const DEFAULT_POPUP_CLASS =
  "max-h-96 border-2 border-border rounded-(--radius) bg-background text-foreground";

const DEFAULT_LIST_CLASS = "p-1";

const DEFAULT_ITEM_CLASS =
  "group flex flex-row items-center justify-between gap-2 border-2 border-transparent px-2 py-1.5 rounded-(--radius) text-sm font-medium text-foreground focus:bg-primary focus:border-border focus:text-primary-foreground disabled:opacity-50";

const DEFAULT_GROUP_CLASS =
  "border-2 border-transparent px-2 py-1.5 text-sm font-medium text-foreground";

const DEFAULT_SEARCH_CLASS =
  "mx-2 mt-2 mb-1 h-9 rounded-(--radius) border-2 border-border bg-secondary px-2.5 text-sm text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

const DEFAULT_CLEAR_BUTTON_CLASS =
  "absolute end-8 top-0 bottom-0 flex items-center justify-center px-1.5 text-primary-foreground rounded-(--radius) focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50";

/** Neobrutalist data-driven Select wrapping `nsh/base` `Select`. */
export function Select(props: SelectProps) {
  const [own, rest] = split(props, [
    "size",
    "invalid",
    "triggerIcon",
    "checkIcon",
    "trigger",
    "clearButton",
    "clearButtonClass",
    "popupClass",
    "listClass",
    "itemClass",
    "groupClass",
    "searchClass",
    "renderItem",
    "empty",
    "items",
    "value",
    "defaultValue",
    "placeholder",
    "cleanable",
    "offset",
    "accessibilityState",
    "accessibilityDescribedBy",
    "class",
    "onChange",
  ]);
  const field = resolveFieldControl(
    () => own.invalid,
    () => own.accessibilityDescribedBy,
  );

  const internalValue = signal<string | null>(own.defaultValue ?? null);
  const currentValue = computed(() =>
    own.value !== undefined ? own.value : internalValue(),
  );
  const selectedItem = computed(() =>
    own.items?.find((item) => item.value === currentValue()),
  );

  const defaultTrigger = () => (
    <View
      accessibilityState={
        field.invalid() !== undefined
          ? { invalid: field.invalid(), ...own.accessibilityState }
          : own.accessibilityState
      }
      class={cn(
        "flex flex-row items-center justify-between gap-2 w-full border-2 rounded-(--radius) bg-primary text-primary-foreground font-medium focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50",
        field.invalid() ? "border-destructive" : "border-border",
        TRIGGER_SIZE_CLASSES[own.size ?? "default"],
      )}
    >
      <Text
        class={cn(
          "flex-1 text-sm font-medium text-primary-foreground",
          own.cleanable && selectedItem() !== undefined ? "pe-8" : undefined,
        )}
      >
        {selectedItem()?.title ?? own.placeholder ?? ""}
      </Text>
      <View class="shrink-0 text-primary-foreground">
        {own.triggerIcon ?? <Icon icon={ChevronDown} size={16} />}
      </View>
    </View>
  );

  const defaultRenderItem = (entry: SelectEntry) => (
    <View class="flex flex-row items-center justify-between gap-2 flex-1">
      <Text class="text-sm font-medium text-foreground group-focus:text-primary-foreground">
        {entry.title}
      </Text>
      <View class="opacity-0 group-selected:opacity-100 text-foreground group-focus:text-primary-foreground">
        {own.checkIcon ?? <Icon icon={Check} size={16} />}
      </View>
    </View>
  );

  const defaultEmpty = () => (
    <View class="px-2.5 py-3 items-center justify-center">
      <Text class="text-sm text-primary-foreground opacity-75">
        No results found.
      </Text>
    </View>
  );

  return (
    <BaseSelect
      popupStartingStyle={popupStartStyle(rest.placement ?? "bottom")}
      popupEndingStyle={POPUP_END_STYLE}
      cover={false}
      {...rest}
      popupStyle={mergeStyleProps(popupTransitionStyle(), rest.popupStyle)}
      items={own.items}
      value={own.value}
      defaultValue={own.defaultValue}
      placeholder={own.placeholder}
      cleanable={own.cleanable}
      offset={own.offset ?? 4}
      accessibilityState={
        field.invalid() !== undefined
          ? { invalid: field.invalid(), ...own.accessibilityState }
          : own.accessibilityState
      }
      accessibilityDescribedBy={field.describedBy()}
      class={cn("relative", own.class)}
      popupClass={cn(DEFAULT_POPUP_CLASS, own.popupClass)}
      listClass={cn(DEFAULT_LIST_CLASS, own.listClass)}
      itemClass={cn(DEFAULT_ITEM_CLASS, own.itemClass)}
      groupClass={cn(DEFAULT_GROUP_CLASS, own.groupClass)}
      searchClass={cn(DEFAULT_SEARCH_CLASS, own.searchClass)}
      clearButtonClass={cn(DEFAULT_CLEAR_BUTTON_CLASS, own.clearButtonClass)}
      clearButton={own.clearButton !== undefined ? own.clearButton : <Icon icon={X} size={14} />}
      trigger={own.trigger !== undefined ? own.trigger : defaultTrigger()}
      renderItem={own.renderItem !== undefined ? own.renderItem : defaultRenderItem}
      empty={own.empty !== undefined ? own.empty : defaultEmpty()}
      onChange={(event) => {
        if (own.value === undefined) {
          internalValue.set(event.value);
        }
        own.onChange?.(event);
      }}
    />
  );
}
