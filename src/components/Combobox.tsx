import { split, Text, View, type JSX } from "nsh";
import {
  Combobox as BaseCombobox,
  type ComboboxProps as BaseComboboxProps,
  type OpenChangeReason,
  type SelectEntry,
  type SelectGroup,
  type SelectItem,
} from "nsh/base";
import { Icon } from "nsh-icon";
import { Check, ChevronsUpDown, X } from "nsh-icon-lucide";
import { cn } from "../cn";
import { mergeStyleProps, POPUP_END_STYLE, popupStartStyle, popupTransitionStyle } from "../internal/style";

export type { OpenChangeReason, SelectEntry, SelectGroup, SelectItem };

export interface ComboboxProps extends BaseComboboxProps {
  /** Render destructive border styling and invalid accessibility state. */
  invalid?: boolean;
  /** Override the default `Check` Chrome Icon shown on selected item rows. */
  checkIcon?: JSX.Element;
}

const DEFAULT_CONTAINER_CLASSES =
  "flex flex-row items-center gap-1.5 min-h-10 w-full border-2 rounded-(--radius) bg-secondary px-2.5 py-1 text-foreground shadow-[4px_4px_0_0_var(--border)] focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 disabled:opacity-50";

const DEFAULT_INPUT_CLASS =
  "flex-1 min-w-16 h-8 bg-transparent px-1 text-sm text-foreground rounded-(--radius) disabled:opacity-50";

const DEFAULT_CLEAR_BUTTON_CLASS =
  "shrink-0 flex items-center justify-center p-1 rounded-(--radius) text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50";

const DEFAULT_TRIGGER_BUTTON_CLASS =
  "shrink-0 flex items-center justify-center p-1 rounded-(--radius) text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:opacity-75 disabled:opacity-50";

const DEFAULT_POPUP_CLASS =
  "border-2 border-border rounded-(--radius) bg-background text-foreground";

const DEFAULT_LIST_CLASS = "p-1";

const DEFAULT_ITEM_CLASS =
  "group flex flex-row items-center justify-between gap-2 border-2 border-transparent px-2 py-1 rounded-(--radius) text-sm font-medium text-foreground focus:bg-primary focus:border-border focus:text-primary-foreground disabled:opacity-50";

const DEFAULT_GROUP_CLASS =
  "px-2 py-1 text-xs font-bold text-foreground";

const DEFAULT_FOOTER_CLASS =
  "border-t-2 border-border px-2.5 py-2 text-xs text-foreground";

/** Neobrutalist data-driven Combobox wrapping `nsh/base` `Combobox`. */
export function Combobox(props: ComboboxProps) {
  const [own, rest] = split(props, [
    "invalid",
    "checkIcon",
    "triggerButton",
    "clearButton",
    "clearButtonClass",
    "inputClass",
    "popupClass",
    "backdropClass",
    "listClass",
    "itemClass",
    "groupClass",
    "footerClass",
    "renderItem",
    "empty",
    "offset",
    "accessibilityState",
    "class",
  ]);

  const defaultTriggerButton = () => (
    <View class={DEFAULT_TRIGGER_BUTTON_CLASS}>
      <Icon icon={ChevronsUpDown} size={16} />
    </View>
  );

  const defaultRenderItem = (entry: SelectEntry) => (
    <View class="flex flex-row items-center justify-between gap-2 flex-1">
      <Text class="text-sm text-foreground group-focus:text-primary-foreground">
        {entry.title}
      </Text>
      <View class="opacity-0 group-selected:opacity-100 text-foreground group-focus:text-primary-foreground">
        {own.checkIcon !== undefined ? own.checkIcon : <Icon icon={Check} size={16} />}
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
    <BaseCombobox
      popupStartingStyle={popupStartStyle(rest.placement ?? "bottom")}
      popupEndingStyle={POPUP_END_STYLE}
      {...rest}
      popupStyle={mergeStyleProps(popupTransitionStyle(), rest.popupStyle)}
      offset={own.offset ?? 4}
      accessibilityState={
        own.invalid
          ? { ...own.accessibilityState, invalid: true }
          : own.accessibilityState
      }
      class={cn(
        DEFAULT_CONTAINER_CLASSES,
        own.invalid ? "border-destructive" : "border-border",
        own.class,
      )}
      inputClass={cn(DEFAULT_INPUT_CLASS, own.inputClass)}
      clearButtonClass={cn(DEFAULT_CLEAR_BUTTON_CLASS, own.clearButtonClass)}
      popupClass={cn(DEFAULT_POPUP_CLASS, own.popupClass)}
      backdropClass={
        own.backdropClass === null ? null : cn("bg-black/80", own.backdropClass)
      }
      listClass={cn(DEFAULT_LIST_CLASS, own.listClass)}
      itemClass={cn(DEFAULT_ITEM_CLASS, own.itemClass)}
      groupClass={cn(DEFAULT_GROUP_CLASS, own.groupClass)}
      footerClass={cn(DEFAULT_FOOTER_CLASS, own.footerClass)}
      clearButton={
        own.clearButton !== undefined ? own.clearButton : <Icon icon={X} size={14} />
      }
      triggerButton={
        own.triggerButton !== undefined ? own.triggerButton : defaultTriggerButton()
      }
      renderItem={own.renderItem !== undefined ? own.renderItem : defaultRenderItem}
      empty={own.empty !== undefined ? own.empty : defaultEmpty()}
    />
  );
}
