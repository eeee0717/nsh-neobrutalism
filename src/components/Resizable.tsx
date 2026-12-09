import { context, split, View, type JSX, type ViewProps } from "nsh";
import {
  ResizablePanel as BaseResizablePanel,
  ResizablePanelGroup as BaseResizablePanelGroup,
  type Axis,
  type ResizablePanelGroupProps as BaseResizablePanelGroupProps,
  type ResizablePanelProps as BaseResizablePanelProps,
  type ResizeHandleContext,
  type ResizeHandleState,
} from "nsh/base";
import { Icon } from "nsh-icon";
import { GripVertical } from "nsh-icon-lucide";
import { cn } from "../cn";

export type ResizableOrientation = Axis;
export type { ResizeHandleContext, ResizeHandleState };

export interface ResizablePanelGroupProps extends BaseResizablePanelGroupProps {
  /**
   * Alias for `axis` (`"horizontal"` or `"vertical"`).
   * @default "horizontal"
   */
  orientation?: ResizableOrientation;
  /**
   * Render a Neobrutalism bordered grip pill with a `GripVertical` Chrome Icon
   * centered on each handle divider (`false` by default).
   * @default false
   */
  withHandle?: boolean;
  /** Override the default `GripVertical` Chrome Icon inside the `withHandle` grip pill. */
  handleIcon?: JSX.Element;
  /** Extra Tailwind classes applied to the grip pill rendered by `withHandle`. */
  handleGripClass?: string;
}

export interface ResizablePanelProps extends BaseResizablePanelProps {}

export interface ResizableHandleProps extends ViewProps {
  /**
   * Whether to show the bordered Neobrutalism grip pill and `GripVertical` Chrome Icon.
   * Defaults to `true` when `ResizableHandle` is rendered directly or via `renderHandle`.
   * @default true
   */
  withHandle?: boolean;
  /** Axis of the enclosing panel group (`"horizontal"` or `"vertical"`). */
  axis?: Axis;
  /** Alias for `axis` (`"horizontal"` or `"vertical"`). */
  orientation?: ResizableOrientation;
  /** Pointer interaction state passed from `ResizeHandleContext`. */
  state?: ResizeHandleState;
  /** Override the default `GripVertical` Chrome Icon inside the grip pill. */
  icon?: JSX.Element;
}

interface ResizableGroupContextValue {
  axis: () => Axis;
}

const ResizableGroupContext = context<ResizableGroupContextValue>({
  axis: () => "horizontal",
});

const GROUP_BASE_CLASSES =
  "overflow-hidden rounded-(--radius) border-2 border-border bg-secondary shadow-[4px_4px_0_0_var(--border)]";

const HANDLE_HORIZONTAL_CLASSES =
  "flex items-center justify-center overflow-visible w-0.5 bg-border group-hover:bg-primary group-active:bg-primary";

const HANDLE_VERTICAL_CLASSES =
  "flex items-center justify-center overflow-visible h-0.5 bg-border group-hover:bg-primary group-active:bg-primary";

const GRIP_PILL_BASE_CLASSES =
  "z-10 flex items-center justify-center rounded-(--radius) border-2 border-border bg-secondary text-foreground";

/**
 * Neobrutalist grip indicator for `ResizablePanelGroup` handles (used by `withHandle`
 * or inside `renderHandle`).
 *
 * Note: `nsh/base` `ResizablePanelGroup` creates interactive resize handles automatically
 * between visible `ResizablePanel` direct children rather than mounting standalone handle
 * elements between panels.
 */
export function ResizableHandle(props: ResizableHandleProps) {
  const [own, rest] = split(props, [
    "withHandle",
    "axis",
    "orientation",
    "state",
    "icon",
    "class",
    "children",
  ]);
  const groupCtx = ResizableGroupContext();
  const resolvedAxis: Axis = own.axis ?? own.orientation ?? groupCtx.axis();
  const showGrip = own.withHandle ?? true;
  const isActive =
    own.state === "hovered" || own.state === "pressed" || own.state === "dragging";

  if (!showGrip && own.children === undefined) {
    return <View {...rest} class={cn("pointer-events-none", own.class)} />;
  }

  return (
    <View
      {...rest}
      class={cn(
        GRIP_PILL_BASE_CLASSES,
        resolvedAxis === "vertical" ? "h-4 w-6" : "h-6 w-4",
        isActive && "bg-primary text-primary-foreground",
        own.class,
      )}
    >
      {own.children !== undefined
        ? own.children
        : own.icon !== undefined
          ? own.icon
          : (
              <Icon
                icon={GripVertical}
                size={12}
                class={resolvedAxis === "vertical" ? "rotate-90" : undefined}
              />
            )}
    </View>
  );
}

/**
 * Neobrutalist resizable split-pane container wrapping `nsh/base` `ResizablePanelGroup`.
 *
 * Frames `ResizablePanel` direct children with a `2px` border, `4px` hard offset shadow,
 * crisp `2px` divider bands, optional `withHandle` `GripVertical` Chrome Icon grip,
 * `disabled` lock, and `onResize` reporting.
 */
export function ResizablePanelGroup(props: ResizablePanelGroupProps) {
  const [own, rest] = split(props, [
    "axis",
    "orientation",
    "withHandle",
    "handleIcon",
    "handleGripClass",
    "handleClass",
    "handleAccessibilityLabel",
    "renderHandle",
    "class",
    "children",
  ]);
  const resolvedAxis: Axis = own.axis ?? own.orientation ?? "horizontal";
  const isVertical = resolvedAxis === "vertical";

  const resolvedRenderHandle =
    own.renderHandle !== undefined
      ? own.renderHandle
      : own.withHandle || own.handleIcon !== undefined
        ? (handleCtx: ResizeHandleContext) => (
            <ResizableHandle
              axis={handleCtx.axis}
              state={handleCtx.state}
              withHandle={true}
              icon={own.handleIcon}
              class={own.handleGripClass}
            />
          )
        : undefined;

  return (
    <ResizableGroupContext.Provider value={{ axis: () => resolvedAxis }}>
      <BaseResizablePanelGroup
        {...rest}
        axis={resolvedAxis}
        handleAccessibilityLabel={
          own.handleAccessibilityLabel !== undefined
            ? own.handleAccessibilityLabel
            : "Resize panel"
        }
        handleClass={cn(
          isVertical ? HANDLE_VERTICAL_CLASSES : HANDLE_HORIZONTAL_CLASSES,
          own.handleClass,
        )}
        renderHandle={resolvedRenderHandle}
        class={cn(GROUP_BASE_CLASSES, own.class)}
      >
        {own.children}
      </BaseResizablePanelGroup>
    </ResizableGroupContext.Provider>
  );
}

/**
 * Individual resizable pane inside `ResizablePanelGroup` wrapping `nsh/base` `ResizablePanel`.
 *
 * Forwards `size`, `minSize`, `maxSize`, `fixed`, `visible`, and `onResize`.
 */
export function ResizablePanel(props: ResizablePanelProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <BaseResizablePanel {...rest} class={cn("overflow-hidden", own.class)}>
      {own.children}
    </BaseResizablePanel>
  );
}
