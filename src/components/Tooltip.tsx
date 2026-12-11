import {
  cleanup,
  context,
  effect,
  keymap,
  signal,
  split,
  View,
  type JSX,
  type StyleProp,
  type ViewProps,
  type ViewStyle,
} from "nsh";
import {
  Tooltip as BaseTooltip,
  type Align,
  type OpenChangeReason,
  type Placement,
  type TooltipProps as BaseTooltipProps,
} from "nsh/base";
import { cn } from "../cn";
import { wrapPrimitiveTextChildren } from "../internal/children";
import { mergeStyleProps, POPUP_END_STYLE, popupStartStyle, popupTransitionStyle } from "../internal/style";

export interface TooltipSharedOptions {
  /** Pointer hover delay in milliseconds before showing. */
  delay?: number;
  /** Preferred side of the trigger for the tooltip bubble. */
  placement?: Placement;
  /** Alignment along the placement side. */
  align?: Align;
  /** Gap in points between trigger and tooltip bubble. */
  offset?: number;
  /** Safe-area margin in points. */
  margin?: number;
  /** Suppress showing the tooltip when true. */
  disabled?: boolean;
}

export interface TooltipProps extends BaseTooltipProps {}

export interface TooltipProviderProps extends TooltipSharedOptions {
  /** Subtree elements receiving these defaults. */
  children?: JSX.Element;
}

export interface TooltipTriggerProps
  extends Omit<ViewProps, "tooltip">,
    TooltipSharedOptions {
  /** Tooltip content wrapped in a Neobrutalist `Tooltip`. */
  content?: JSX.Element;
  /** Pre-built `<Tooltip>` element or tooltip content alias. */
  tooltip?: JSX.Element;
  /** Controlled open state forwarded to the rendered `Tooltip`. */
  open?: boolean | null;
  /** Initial open state for uncontrolled mode. */
  defaultOpen?: boolean;
  /** Additional Tailwind classes applied to the tooltip bubble. */
  tooltipClass?: string;
  /** Inline style applied to the tooltip bubble. */
  tooltipStyle?: StyleProp<ViewStyle>;
  /** Optional `testID` forwarded to the rendered `Tooltip` bubble. */
  tooltipTestID?: string;
  /** Entrance starting classes forwarded to `Tooltip`. */
  startingClass?: string | null;
  /** Entrance starting style forwarded to `Tooltip`. */
  startingStyle?: StyleProp<ViewStyle>;
  /** Exit ending classes forwarded to `Tooltip`. */
  endingClass?: string | null;
  /** Exit ending style forwarded to `Tooltip`. */
  endingStyle?: StyleProp<ViewStyle>;
  /** Fired when the tooltip requests an open state change. */
  onOpenChange?: (event: { open: boolean; reason: OpenChangeReason }) => void;
  /** Fired when the tooltip is shown. */
  onOpen?: () => void;
  /** Fired when the tooltip is hidden. */
  onClose?: () => void;
}

type TooltipContextValue = {
  [K in keyof TooltipSharedOptions]-?: () => TooltipSharedOptions[K];
};

const TooltipContext = context<TooltipContextValue>({
  delay: () => undefined,
  placement: () => undefined,
  align: () => undefined,
  offset: () => undefined,
  margin: () => undefined,
  disabled: () => undefined,
});

const TOOLTIP_PROPS = new WeakMap<object, TooltipProps>();

const DEFAULT_TOOLTIP_CLASS =
  "border-2 border-border rounded-(--radius) bg-secondary text-foreground px-3 py-1.5 text-sm font-medium";

const DEFAULT_TOOLTIP_TEXT_CLASS = "text-sm font-medium text-foreground";

function mergeHandlers<Args extends unknown[]>(
  first?: (...args: Args) => void,
  second?: (...args: Args) => void,
): ((...args: Args) => void) | undefined {
  if (first === undefined) return second;
  if (second === undefined) return first;
  return (...args: Args) => {
    first(...args);
    second(...args);
  };
}

/**
 * Provides shared `delay`, `placement`, `align`, `offset`, `margin`, and `disabled`
 * defaults to descendant `Tooltip` components while leveraging NSH core's built-in
 * 300ms tooltip grace period.
 */
export function TooltipProvider(props: TooltipProviderProps) {
  const parent = TooltipContext();

  return (
    <TooltipContext.Provider
      value={{
        delay: () => (props.delay !== undefined ? props.delay : parent.delay()),
        placement: () =>
          props.placement !== undefined ? props.placement : parent.placement(),
        align: () => (props.align !== undefined ? props.align : parent.align()),
        offset: () => (props.offset !== undefined ? props.offset : parent.offset()),
        margin: () => (props.margin !== undefined ? props.margin : parent.margin()),
        disabled: () =>
          props.disabled !== undefined ? props.disabled : parent.disabled(),
      }}
    >
      {props.children}
    </TooltipContext.Provider>
  );
}

/**
 * Neobrutalist floating tooltip bubble wrapping `nsh/base` `Tooltip`.
 *
 * Attach directly via NSH's native `tooltip={<Tooltip>...</Tooltip>}` host prop or
 * via `TooltipTrigger`. Primitive text/number children are automatically wrapped in
 * styled `<Text>`.
 */
export function Tooltip(props: TooltipProps) {
  const [own, rest] = split(props, [
    "open",
    "defaultOpen",
    "onOpenChange",
    "placement",
    "align",
    "offset",
    "margin",
    "delay",
    "disabled",
    "class",
    "children",
  ]);
  const ctx = TooltipContext();
  const internalOpen = signal(own.defaultOpen ?? false);
  const isOpen = () => own.open ?? internalOpen();
  const isDisabled = () => own.disabled ?? ctx.disabled();

  function changeOpen(event: { open: boolean; reason: OpenChangeReason }) {
    if (own.open == null) internalOpen.set(event.open);
    own.onOpenChange?.(event);
  }

  effect(() => {
    if (!isOpen() || isDisabled()) return;
    cleanup(keymap.bind("escape", () => changeOpen({ open: false, reason: "cancel" }), {
      passThrough: true,
    }));
  });

  const element = (
    <BaseTooltip
      {...rest}
      open={isOpen()}
      onOpenChange={changeOpen}
      style={mergeStyleProps(popupTransitionStyle(), rest.style)}
      startingStyle={rest.startingStyle === undefined ? popupStartStyle(own.placement ?? ctx.placement() ?? "top") : rest.startingStyle}
      endingStyle={rest.endingStyle === undefined ? POPUP_END_STYLE : rest.endingStyle}
      placement={own.placement ?? ctx.placement() ?? "top"}
      align={own.align ?? ctx.align() ?? "center"}
      offset={own.offset ?? ctx.offset() ?? 4}
      margin={own.margin ?? ctx.margin() ?? 8}
      delay={own.delay ?? ctx.delay() ?? 0}
      disabled={isDisabled()}
      class={cn(DEFAULT_TOOLTIP_CLASS, own.class)}
    >
      {wrapPrimitiveTextChildren(own.children, DEFAULT_TOOLTIP_TEXT_CLASS)}
    </BaseTooltip>
  );

  if (element !== null && (typeof element === "object" || typeof element === "function")) {
    TOOLTIP_PROPS.set(element as object, props);
  }

  return element;
}

/**
 * Convenience trigger wrapper attaching a Neobrutalist `Tooltip` to any child element
 * via `content` or `tooltip` without manually wiring `HostProps.tooltip`.
 */
export function TooltipTrigger(props: TooltipTriggerProps) {
  const [own, rest] = split(props, [
    "content",
    "tooltip",
    "open",
    "defaultOpen",
    "placement",
    "align",
    "offset",
    "margin",
    "delay",
    "disabled",
    "tooltipClass",
    "tooltipStyle",
    "tooltipTestID",
    "startingClass",
    "startingStyle",
    "endingClass",
    "endingStyle",
    "onOpenChange",
    "onOpen",
    "onClose",
    "class",
    "children",
  ]);

  const buildTooltip = (body: JSX.Element) => (
    <Tooltip
      open={own.open}
      defaultOpen={own.defaultOpen}
      placement={own.placement}
      align={own.align}
      offset={own.offset}
      margin={own.margin}
      delay={own.delay}
      disabled={own.disabled}
      class={own.tooltipClass}
      style={own.tooltipStyle}
      testID={own.tooltipTestID}
      startingClass={own.startingClass}
      startingStyle={own.startingStyle}
      endingClass={own.endingClass}
      endingStyle={own.endingStyle}
      onOpenChange={own.onOpenChange}
      onOpen={own.onOpen}
      onClose={own.onClose}
    >
      {body}
    </Tooltip>
  );

  const rebuildTooltip = (innerProps: TooltipProps) => {
    const [innerOwn, innerRest] = split(innerProps, [
      "open",
      "defaultOpen",
      "placement",
      "align",
      "offset",
      "margin",
      "delay",
      "disabled",
      "class",
      "style",
      "testID",
      "startingClass",
      "startingStyle",
      "endingClass",
      "endingStyle",
      "onOpenChange",
      "onOpen",
      "onClose",
      "children",
    ]);

    return (
      <Tooltip
        {...innerRest}
        open={own.open !== undefined ? own.open : innerOwn.open}
        defaultOpen={
          own.defaultOpen !== undefined ? own.defaultOpen : innerOwn.defaultOpen
        }
        placement={own.placement !== undefined ? own.placement : innerOwn.placement}
        align={own.align !== undefined ? own.align : innerOwn.align}
        offset={own.offset !== undefined ? own.offset : innerOwn.offset}
        margin={own.margin !== undefined ? own.margin : innerOwn.margin}
        delay={own.delay !== undefined ? own.delay : innerOwn.delay}
        disabled={own.disabled !== undefined ? own.disabled : innerOwn.disabled}
        class={cn(innerOwn.class, own.tooltipClass)}
        style={mergeStyleProps(innerOwn.style, own.tooltipStyle)}
        testID={own.tooltipTestID !== undefined ? own.tooltipTestID : innerOwn.testID}
        startingClass={
          own.startingClass !== undefined ? own.startingClass : innerOwn.startingClass
        }
        startingStyle={mergeStyleProps(innerOwn.startingStyle, own.startingStyle)}
        endingClass={
          own.endingClass !== undefined ? own.endingClass : innerOwn.endingClass
        }
        endingStyle={mergeStyleProps(innerOwn.endingStyle, own.endingStyle)}
        onOpenChange={mergeHandlers(innerOwn.onOpenChange, own.onOpenChange)}
        onOpen={mergeHandlers(innerOwn.onOpen, own.onOpen)}
        onClose={mergeHandlers(innerOwn.onClose, own.onClose)}
      >
        {innerOwn.children}
      </Tooltip>
    );
  };

  const resolveTooltip = (): JSX.Element | undefined => {
    if (own.content !== undefined) {
      return buildTooltip(own.content);
    }
    const rawTooltip = own.tooltip;
    if (rawTooltip === undefined) {
      return undefined;
    }
    if (
      rawTooltip !== null &&
      (typeof rawTooltip === "object" || typeof rawTooltip === "function")
    ) {
      const innerProps = TOOLTIP_PROPS.get(rawTooltip as object);
      if (innerProps !== undefined) {
        return rebuildTooltip(innerProps);
      }
    }
    return buildTooltip(rawTooltip);
  };

  return (
    <View
      {...rest}
      class={cn("self-start", own.class)}
      tooltip={resolveTooltip()}
    >
      {own.children}
    </View>
  );
}
