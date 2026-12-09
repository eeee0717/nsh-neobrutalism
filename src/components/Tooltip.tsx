import {
  context,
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

export interface TooltipProps extends BaseTooltipProps {}

export interface TooltipProviderProps {
  /** Default hover delay in milliseconds before tooltips in this subtree open. */
  delay?: number;
  /** Default placement side for tooltips in this subtree. */
  placement?: Placement;
  /** Default alignment along the placement side for tooltips in this subtree. */
  align?: Align;
  /** Default gap in points between trigger and tooltip bubble. */
  offset?: number;
  /** Default safe-area margin in points for tooltips in this subtree. */
  margin?: number;
  /** Disable tooltips across this subtree unless overridden on an individual `Tooltip`. */
  disabled?: boolean;
  /** Subtree elements receiving these defaults. */
  children?: JSX.Element;
}

export interface TooltipTriggerProps extends Omit<ViewProps, "tooltip"> {
  /** Tooltip content wrapped in a Neobrutalist `Tooltip`. */
  content?: JSX.Element;
  /** Pre-built `<Tooltip>` element or tooltip content alias. */
  tooltip?: JSX.Element;
  /** Controlled open state forwarded to the rendered `Tooltip`. */
  open?: boolean | null;
  /** Initial open state for uncontrolled mode. */
  defaultOpen?: boolean;
  /** Preferred side of the trigger for the tooltip bubble. */
  placement?: Placement;
  /** Alignment along the placement side. */
  align?: Align;
  /** Gap in points between trigger and tooltip bubble. */
  offset?: number;
  /** Safe-area margin in points. */
  margin?: number;
  /** Pointer hover delay in milliseconds before showing. */
  delay?: number;
  /** Suppress showing the tooltip when true. */
  disabled?: boolean;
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

interface TooltipContextValue {
  delay: () => number | undefined;
  placement: () => Placement | undefined;
  align: () => Align | undefined;
  offset: () => number | undefined;
  margin: () => number | undefined;
  disabled: () => boolean | undefined;
}

const TooltipContext = context<TooltipContextValue>({
  delay: () => undefined,
  placement: () => undefined,
  align: () => undefined,
  offset: () => undefined,
  margin: () => undefined,
  disabled: () => undefined,
});

const TOOLTIP_ELEMENTS = new WeakSet<object>();

const DEFAULT_TOOLTIP_CLASS =
  "border-2 border-border rounded-(--radius) bg-primary text-primary-foreground px-3 py-1.5 text-sm font-medium shadow-[4px_4px_0_0_var(--border)]";

const DEFAULT_TOOLTIP_TEXT_CLASS = "text-sm font-medium text-primary-foreground";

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

  const element = (
    <BaseTooltip
      {...rest}
      placement={own.placement ?? ctx.placement() ?? "top"}
      align={own.align ?? ctx.align() ?? "center"}
      offset={own.offset ?? ctx.offset() ?? 6}
      margin={own.margin ?? ctx.margin() ?? 8}
      delay={own.delay ?? ctx.delay()}
      disabled={own.disabled ?? ctx.disabled()}
      class={cn(DEFAULT_TOOLTIP_CLASS, own.class)}
    >
      {wrapPrimitiveTextChildren(own.children, DEFAULT_TOOLTIP_TEXT_CLASS)}
    </BaseTooltip>
  );

  if (element !== null && (typeof element === "object" || typeof element === "function")) {
    TOOLTIP_ELEMENTS.add(element as object);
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
      (typeof rawTooltip === "object" || typeof rawTooltip === "function") &&
      TOOLTIP_ELEMENTS.has(rawTooltip as object)
    ) {
      return rawTooltip;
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
