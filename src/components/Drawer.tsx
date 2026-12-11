import {
  split,
  View,
  type JSX,
  type TextProps,
  type ViewProps,
} from "nsh";
import {
  type SheetDetent,
  type SheetProps as BaseSheetProps,
} from "nsh/base";
import { cn } from "../cn";
import {
  PanelClose,
  PanelContent,
  panelContentVariants,
  PanelDescription,
  PanelFooter,
  PanelHeader,
  PanelRoot,
  PanelTitle,
  PanelTrigger,
  type PanelSide,
} from "../internal/modal";
import { type ButtonProps } from "./Button";

export type DrawerSide = PanelSide;
export type { SheetDetent };

export interface DrawerProps extends ViewProps {
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state for uncontrolled mode (default `false`). */
  defaultOpen?: boolean;
  /** Called when the drawer opens or closes. */
  onOpenChange?: (open: boolean) => void;
}

export interface DrawerTriggerProps extends ButtonProps {}
export interface DrawerCloseProps extends ButtonProps {}
export interface DrawerSwipeHandleProps extends ViewProps {}

export interface DrawerContentVariantsOptions {
  /** Edge of the screen the drawer docks to (default `"bottom"`). */
  side?: DrawerSide;
  /** Additional Tailwind classes appended last. */
  class?: string;
}

export interface DrawerContentProps extends Omit<BaseSheetProps, "side"> {
  /** Edge of the screen the drawer docks to (default `"bottom"`). */
  side?: DrawerSide;
  /** Render the top-right dismiss button inside the drawer (default `false`). */
  showCloseButton?: boolean;
  /** Override the default `X` Chrome Icon inside the close button. */
  closeIcon?: JSX.Element;
  /** Accessible label for the close button (default `"Close"`). */
  closeButtonAccessibilityLabel?: string;
  /** Optional testID for the close button. */
  closeButtonTestID?: string;
  /** Additional Tailwind classes for the close button. */
  closeButtonClass?: string;
}

export interface DrawerHeaderProps extends ViewProps {}
export interface DrawerFooterProps extends ViewProps {}
export interface DrawerTitleProps extends TextProps {}
export interface DrawerDescriptionProps extends TextProps {}

const GRABBER_CONTAINER_CLASSES =
  "mx-auto flex items-center justify-center rounded-(--radius) px-4 pt-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

/** Compute Neobrutalism `DrawerContent` panel Tailwind classes for a given edge side. */
export function drawerContentVariants(options?: DrawerContentVariantsOptions): string {
  return panelContentVariants({
    variant: "drawer",
    side: options?.side,
    class: options?.class,
  });
}

/** Root edge-docked drawer container managing controlled and uncontrolled open state. */
export function Drawer(props: DrawerProps) {
  return <PanelRoot {...props} />;
}

/** Interactive trigger button that opens its enclosing `Drawer`. */
export function DrawerTrigger(props: DrawerTriggerProps) {
  return <PanelTrigger {...props} />;
}

/** Interactive button that closes its enclosing `Drawer`. */
export function DrawerClose(props: DrawerCloseProps) {
  return <PanelClose {...props} />;
}

/** Centered Neobrutalism pill handle rendered inside `DrawerContent`'s top grabber frame. */
export function DrawerSwipeHandle(props: DrawerSwipeHandleProps) {
  const [own, rest] = split(props, ["class"]);

  return (
    <View
      {...rest}
      class={cn("mx-auto h-2 w-[100px] rounded-full bg-border", own.class)}
    />
  );
}

/** Edge-docked modal drawer panel over `nsh/base` `Sheet` with bottom-first defaults. */
export function DrawerContent(props: DrawerContentProps) {
  const [own, rest] = split(props, [
    "side",
    "closeOnSwipe",
    "grabber",
    "grabberClass",
    "grabberContent",
    "grabberAccessibilityLabel",
  ]);
  const side = (): DrawerSide => own.side ?? "bottom";

  return (
    <PanelContent
      {...rest}
      variant="drawer"
      defaultShowCloseButton={false}
      side={side()}
      closeOnSwipe={own.closeOnSwipe ?? true}
      grabber={own.grabber ?? side() === "bottom"}
      grabberClass={
        own.grabberClass === null
          ? null
          : cn(GRABBER_CONTAINER_CLASSES, own.grabberClass)
      }
      grabberContent={
        own.grabberContent !== undefined ? own.grabberContent : <DrawerSwipeHandle />
      }
      grabberAccessibilityLabel={
        own.grabberAccessibilityLabel === null
          ? null
          : (own.grabberAccessibilityLabel ?? "Resize drawer")
      }
    />
  );
}

/** Header section inside `DrawerContent`. */
export function DrawerHeader(props: DrawerHeaderProps) {
  const [own, rest] = split(props, ["class"]);
  return <PanelHeader {...rest} class={cn("p-4", own.class)} />;
}

/** Footer action bar inside `DrawerContent`. */
export function DrawerFooter(props: DrawerFooterProps) {
  const [own, rest] = split(props, ["class"]);
  return <PanelFooter {...rest} class={cn("flex-col flex-nowrap items-stretch p-4", own.class)} />;
}

/** Bold title heading inside `DrawerHeader`. */
export function DrawerTitle(props: DrawerTitleProps) {
  const [own, rest] = split(props, ["class"]);
  return <PanelTitle {...rest} class={cn("leading-none", own.class)} />;
}

/** Secondary description copy inside `DrawerHeader`. */
export function DrawerDescription(props: DrawerDescriptionProps) {
  const [own, rest] = split(props, ["class"]);
  return <PanelDescription {...rest} class={cn("leading-normal", own.class)} />;
}
