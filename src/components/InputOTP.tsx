import { split, View, type JSX, type ViewProps } from "nsh";
import {
  OtpInput as BaseOtpInput,
  type OtpInputCompleteEvent,
  type OtpInputProps as BaseOtpInputProps,
  type OtpInputRef,
  type OtpInputValidationType,
} from "nsh/base";
import { Icon } from "nsh-icon";
import { Dot } from "nsh-icon-lucide";
import { cn } from "../cn";
import { wrapPrimitiveTextChildren } from "../internal/children";

export type { OtpInputCompleteEvent, OtpInputRef, OtpInputValidationType };

export interface InputOTPProps extends BaseOtpInputProps {
  /** Applies destructive border styling and marks the field invalid for assistive technologies. */
  invalid?: boolean;
}

export interface InputOTPSeparatorProps extends ViewProps {
  /** Override the default `Dot` Chrome Icon. */
  icon?: JSX.Element;
}

const INPUT_OTP_OUTER_CLASSES = "flex flex-row items-center gap-4";
const INPUT_OTP_GROUP_CLASSES = "flex flex-row gap-2 disabled:opacity-50";
const INPUT_OTP_CELL_CLASSES =
  "size-10 flex items-center justify-center border-2 rounded-(--radius) bg-secondary text-sm font-bold text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 data-filled:bg-primary data-filled:text-primary-foreground disabled:opacity-50";
const INPUT_OTP_CARET_CLASSES = "h-5 w-0.5 bg-foreground";

/**
 * Neobrutalist one-time-code input wrapping `nsh/base` `OtpInput`.
 *
 * Cells are generated internally by `nsh/base` `OtpInput` from `length` and `groups`
 * rather than JSX slot children.
 */
export function InputOTP(props: InputOTPProps) {
  const [own, rest] = split(props, [
    "invalid",
    "disabled",
    "class",
    "groupClass",
    "cellClass",
    "caretClass",
    "accessibilityState",
  ]);

  return (
    <BaseOtpInput
      {...rest}
      disabled={own.disabled}
      accessibilityState={
        own.invalid !== undefined
          ? { invalid: own.invalid, ...own.accessibilityState }
          : own.accessibilityState
      }
      class={cn(INPUT_OTP_OUTER_CLASSES, own.class)}
      groupClass={cn(INPUT_OTP_GROUP_CLASSES, own.groupClass)}
      cellClass={cn(
        INPUT_OTP_CELL_CLASSES,
        own.invalid ? "border-destructive" : "border-border",
        own.cellClass,
      )}
      caretClass={cn(INPUT_OTP_CARET_CLASSES, own.caretClass)}
    />
  );
}

/** Visual separator helper rendering a `Dot` Chrome Icon between OTP groups. */
export function InputOTPSeparator(props: InputOTPSeparatorProps) {
  const [own, rest] = split(props, [
    "icon",
    "class",
    "children",
    "accessibilityElementsHidden",
  ]);

  return (
    <View
      {...rest}
      accessibilityElementsHidden={own.accessibilityElementsHidden ?? true}
      class={cn("flex items-center justify-center text-foreground", own.class)}
    >
      {own.children !== undefined
        ? wrapPrimitiveTextChildren(own.children, "text-sm font-bold text-foreground")
        : own.icon !== undefined
          ? own.icon
          : <Icon icon={Dot} size={20} />}
    </View>
  );
}
