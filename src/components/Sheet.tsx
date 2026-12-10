import {
  split,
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
import { DISPLACEMENT_RESET_CLASSES } from "../internal/style";

export type SheetSide = PanelSide;
export type { SheetDetent };

export interface SheetProps extends ViewProps {
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state for uncontrolled mode (default `false`). */
  defaultOpen?: boolean;
  /** Called when the sheet opens or closes. */
  onOpenChange?: (open: boolean) => void;
}

export interface SheetTriggerProps extends ButtonProps {}
export interface SheetCloseProps extends ButtonProps {}

export interface SheetContentProps extends Omit<BaseSheetProps, "side"> {
  /** Edge of the screen the sheet docks to (default `"right"`). */
  side?: SheetSide;
  /** Render the top-right dismiss button inside the sheet (default `true`). */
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

export interface SheetHeaderProps extends ViewProps {}
export interface SheetFooterProps extends ViewProps {}
export interface SheetTitleProps extends TextProps {}
export interface SheetDescriptionProps extends TextProps {}

/** Compute Neobrutalism `SheetContent` panel Tailwind classes for a given edge side. */
export function sheetContentVariants(options?: {
  side?: SheetSide;
  class?: string;
}): string {
  return panelContentVariants({
    variant: "sheet",
    side: options?.side,
    class: options?.class,
  });
}

/** Root edge-docked sheet container managing controlled and uncontrolled open state. */
export function Sheet(props: SheetProps) {
  return <PanelRoot {...props} />;
}

/** Interactive trigger button that opens its enclosing `Sheet`. */
export function SheetTrigger(props: SheetTriggerProps) {
  return <PanelTrigger {...props} />;
}

/** Interactive button that closes its enclosing `Sheet`. */
export function SheetClose(props: SheetCloseProps) {
  return <PanelClose {...props} />;
}

/** Edge-docked modal sheet panel over `nsh/base` `Sheet`. */
export function SheetContent(props: SheetContentProps) {
  const [own, rest] = split(props, ["closeButtonClass"]);
  return (
    <PanelContent
      {...rest}
      closeButtonClass={cn("size-4 border-0 bg-transparent", DISPLACEMENT_RESET_CLASSES, own.closeButtonClass)}
      variant="sheet"
      defaultShowCloseButton={true}
    />
  );
}

/** Header section inside `SheetContent`. */
export function SheetHeader(props: SheetHeaderProps) {
  const [own, rest] = split(props, ["class"]);
  return <PanelHeader {...rest} class={cn("p-4", own.class)} />;
}

/** Footer action bar inside `SheetContent`. */
export function SheetFooter(props: SheetFooterProps) {
  const [own, rest] = split(props, ["class"]);
  return <PanelFooter {...rest} class={cn("flex-col flex-nowrap items-stretch p-4", own.class)} />;
}

/** Bold title heading inside `SheetHeader`. */
export function SheetTitle(props: SheetTitleProps) {
  const [own, rest] = split(props, ["class"]);
  return <PanelTitle {...rest} class={cn("text-base leading-normal tracking-normal", own.class)} />;
}

/** Secondary description copy inside `SheetHeader`. */
export function SheetDescription(props: SheetDescriptionProps) {
  const [own, rest] = split(props, ["class"]);
  return <PanelDescription {...rest} class={cn("leading-normal", own.class)} />;
}
