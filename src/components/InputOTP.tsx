import { split, View, windowSize, type JSX, type ViewProps } from "nsh";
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
import { normalizeOtpGroupCount } from "../internal/geometry";

export type { OtpInputCompleteEvent, OtpInputRef, OtpInputValidationType };

export interface InputOTPProps extends BaseOtpInputProps {
  /** Applies destructive border styling and marks the field invalid for assistive technologies. */
  invalid?: boolean;
  /** Show dots between groups using the default cell and group layout. */
  showSeparators?: boolean;
}

export interface InputOTPSeparatorProps extends ViewProps {
  /** Override the default `Dot` Chrome Icon. */
  icon?: JSX.Element;
}

const INPUT_OTP_OUTER_CLASSES = "flex flex-row items-center gap-4";
const INPUT_OTP_GROUP_CLASSES = "flex flex-row gap-0 disabled:opacity-50";
const INPUT_OTP_CELL_CLASSES =
  "size-10 flex items-center justify-center border-y-2 border-e-2 first:border-s-2 first:rounded-s-(--radius) last:rounded-e-(--radius) bg-secondary text-sm font-medium text-foreground focus:z-10 focus:ring-1 focus:ring-ring";
const INPUT_OTP_CARET_CLASSES = "h-4 w-px bg-foreground";

/**
 * Neobrutalist one-time-code input wrapping `nsh/base` `OtpInput`.
 *
 * Cells are generated internally by `nsh/base` `OtpInput` from `length` and `groups`
 * rather than JSX slot children.
 */
export function InputOTP(props: InputOTPProps) {
  const [own, rest] = split(props, [
    "invalid",
    "showSeparators",
    "disabled",
    "class",
    "groupClass",
    "cellClass",
    "caretClass",
    "accessibilityState",
  ]);

  const cellSize = () => !own.showSeparators || windowSize().width >= 340 ? 40
    : windowSize().width >= 310 ? 32 : 28;
  const groupCount = () => normalizeOtpGroupCount(rest.length, rest.groups);
  const input = (
    <BaseOtpInput
      {...rest}
      disabled={own.disabled}
      accessibilityState={
        own.invalid !== undefined
          ? { invalid: own.invalid, ...own.accessibilityState }
          : own.accessibilityState
      }
      class={cn(INPUT_OTP_OUTER_CLASSES, own.showSeparators && "gap-8", own.class)}
      groupClass={cn(INPUT_OTP_GROUP_CLASSES, own.groupClass)}
      cellClass={cn(
        INPUT_OTP_CELL_CLASSES,
        cellSize() === 32 && "size-8",
        cellSize() === 28 && "size-7",
        own.invalid ? "border-destructive focus:ring-destructive" : "border-border",
        own.cellClass,
      )}
      caretClass={cn(INPUT_OTP_CARET_CLASSES, own.caretClass)}
    />
  );

  if (!own.showSeparators) return input;

  return (
    <View class="relative">
      {input}
      <View class="absolute inset-0 flex-row items-center pointer-events-none" accessibilityElementsHidden>
        {() => {
          const count = groupCount();
          const cells = Math.floor(rest.length / count);
          const remainder = rest.length % count;
          return Array.from({ length: count - 1 }, (_, index) => (
            <>
              <View style={{ width: (cells + (index < remainder ? 1 : 0)) * cellSize() }} class="shrink-0" />
              <InputOTPSeparator class="w-8 shrink-0" style={{ opacity: own.disabled ? 0.5 : 1 }} />
            </>
          ));
        }}
      </View>
    </View>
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
          : <Icon icon={Dot} size={16} />}
    </View>
  );
}
