import { context, signal, split, Text, View, type JSX, type ViewProps } from "nsh";
import {
  Tab as BaseTab,
  Tabs as BaseTabs,
  type TabProps as BaseTabProps,
  type TabsProps as BaseTabsProps,
} from "nsh/base";
import { cn } from "../cn";

export type TabsOrientation = "horizontal" | "vertical";
export type TabsListVariant = "default" | "line";

export interface TabsProps extends ViewProps {
  /** Controlled active tab value. */
  value?: string;
  /** Initial active tab value for uncontrolled mode. */
  defaultValue?: string;
  /** Called when the active tab changes (via pointer press or arrow-key automatic activation). */
  onValueChange?: (value: string) => void;
  /**
   * Axis of the tab list (`"horizontal"` or `"vertical"`).
   * Passed to `nsh/base` `Tabs` (read on mount for arrow-key navigation) and used for flex layout.
   * @default "horizontal"
   */
  orientation?: TabsOrientation;
}

export interface TabsListProps extends BaseTabsProps {
  /** Visual variant of the tab list container (`"default"` pill bar or `"line"` underlined bar). */
  variant?: TabsListVariant;
}

export interface TabsTriggerProps extends Omit<BaseTabProps, "selected"> {
  /** Unique value matching this trigger to its `TabsContent` panel. */
  value: string;
}

export interface TabsContentProps extends ViewProps {
  /** Value matching the `TabsTrigger` that activates this panel. */
  value: string;
  /** Keep the panel mounted in the tree when inactive (hidden via `display: "none"`). */
  forceMount?: boolean;
}

interface TabsContextValue {
  value: () => string | undefined;
  setValue: (next: string) => void;
  orientation: () => TabsOrientation;
}

const TabsContext = context<TabsContextValue>({
  value: () => undefined,
  setValue: () => {},
  orientation: () => "horizontal",
});

const LIST_VARIANT_CLASSES: Record<TabsListVariant, string> = {
  default: "self-start border-2 border-border rounded-(--radius) bg-secondary p-1",
  line: "border-b-2 border-border bg-transparent pb-1",
};

/** Compute Neobrutalism `TabsList` Tailwind classes for a given variant and orientation. */
export function tabsListVariants(options?: {
  variant?: TabsListVariant;
  orientation?: TabsOrientation;
  class?: string;
}): string {
  const variant = options?.variant ?? "default";
  const orientation = options?.orientation ?? "horizontal";
  return cn(
    "flex gap-1",
    orientation === "vertical" ? "flex-col items-stretch" : "flex-row items-center",
    LIST_VARIANT_CLASSES[variant],
    options?.class,
  );
}

/**
 * Root tabbed navigation container managing controlled (`value`) and uncontrolled
 * (`defaultValue`) selection across `TabsList`, `TabsTrigger`, and `TabsContent`.
 *
 * Note: Underlying `nsh/base` `Tabs` uses automatic activation on arrow keys (moving
 * focus with Left/Right/Up/Down/Home/End immediately invokes `onPress` and selects the tab).
 */
export function Tabs(props: TabsProps) {
  const [own, rest] = split(props, [
    "value",
    "defaultValue",
    "onValueChange",
    "orientation",
    "class",
    "children",
  ]);
  const internalValue = signal<string | undefined>(own.defaultValue);
  const activeValue = () => (own.value !== undefined ? own.value : internalValue());
  const orientation = (): TabsOrientation => own.orientation ?? "horizontal";

  const setValue = (next: string) => {
    if (next === activeValue()) {
      return;
    }
    if (own.value === undefined) {
      internalValue.set(next);
    }
    own.onValueChange?.(next);
  };

  return (
    <TabsContext.Provider value={{ value: activeValue, setValue, orientation }}>
      <View
        {...rest}
        class={cn(
          "flex gap-2",
          orientation() === "vertical" ? "flex-row items-start" : "flex-col",
          own.class,
        )}
      >
        {own.children}
      </View>
    </TabsContext.Provider>
  );
}

/**
 * Tab list container over `nsh/base` `Tabs`.
 *
 * `nsh/base` `Tabs` uses `orientation` only for arrow-key axis and automatic activation,
 * so `tabsListVariants` explicitly applies `flex-row` (horizontal) or `flex-col` (vertical).
 */
export function TabsList(props: TabsListProps) {
  const [own, rest] = split(props, ["variant", "orientation", "class", "children"]);
  const ctx = TabsContext();
  const orientation = (): TabsOrientation =>
    own.orientation === "vertical" || own.orientation === "horizontal"
      ? own.orientation
      : ctx.orientation();

  return (
    <BaseTabs
      {...rest}
      orientation={orientation()}
      class={tabsListVariants({
        variant: own.variant,
        orientation: orientation(),
        class: own.class,
      })}
    >
      {own.children}
    </BaseTabs>
  );
}

const TRIGGER_TEXT_CLASSES =
  "text-sm font-semibold leading-none text-foreground group-selected:text-primary-foreground";

function renderTriggerChildren(children: JSX.Element): JSX.Element {
  if (typeof children === "string" || typeof children === "number") {
    return <Text class={TRIGGER_TEXT_CLASSES}>{String(children)}</Text>;
  }
  if (Array.isArray(children)) {
    return children.map((child) => renderTriggerChildren(child));
  }
  if (typeof children === "function") {
    return () => renderTriggerChildren((children as () => JSX.Element)());
  }
  return children;
}

/** Interactive tab button over `nsh/base` `Tab` synchronized with `TabsContext`. */
export function TabsTrigger(props: TabsTriggerProps) {
  const [own, rest] = split(props, ["value", "disabled", "onPress", "class", "children"]);
  const ctx = TabsContext();
  const isSelected = () => ctx.value() === own.value;

  return (
    <BaseTab
      {...rest}
      selected={isSelected()}
      disabled={own.disabled}
      onPress={() => {
        if (own.disabled) {
          return;
        }
        ctx.setValue(own.value);
        own.onPress?.();
      }}
      class={cn(
        "group flex flex-row items-center justify-center gap-1.5 rounded-(--radius) border-2 border-transparent px-3 py-1.5 text-sm font-semibold text-foreground selected:bg-primary selected:text-primary-foreground selected:border-border focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50",
        own.class,
      )}
    >
      {renderTriggerChildren(own.children)}
    </BaseTab>
  );
}

/** Content panel rendered with `role="tabpanel"` when its `value` matches the active tab. */
export function TabsContent(props: TabsContentProps) {
  const [own, rest] = split(props, [
    "value",
    "forceMount",
    "role",
    "class",
    "style",
    "accessibilityElementsHidden",
    "children",
  ]);
  const ctx = TabsContext();
  const isActive = () => ctx.value() === own.value;

  return (
    <If when={() => Boolean(own.forceMount) || isActive()}>
      <View
        {...rest}
        role={own.role ?? "tabpanel"}
        accessibilityElementsHidden={
          own.accessibilityElementsHidden !== undefined
            ? own.accessibilityElementsHidden
            : !isActive()
              ? true
              : undefined
        }
        style={
          !isActive()
            ? own.style !== undefined
              ? [{ display: "none" }, own.style]
              : { display: "none" }
            : own.style
        }
        class={cn(
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          ctx.orientation() === "vertical" && "flex-1",
          !isActive() && "hidden",
          own.class,
        )}
      >
        {own.children}
      </View>
    </If>
  );
}
