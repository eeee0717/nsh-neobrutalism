import { context } from "nsh";

export type ButtonGroupOrientation = "horizontal" | "vertical";

export interface ButtonGroupContextValue {
  orientation: () => ButtonGroupOrientation;
  inGroup: () => boolean;
}

export const ButtonGroupContext = context<ButtonGroupContextValue>({
  orientation: () => "horizontal",
  inGroup: () => false,
});

export function joinedButtonClasses(orientation: ButtonGroupOrientation): string {
  return orientation === "vertical"
    ? "rounded-none first:rounded-t-(--radius) last:rounded-b-(--radius) -mt-0.5 first:mt-0"
    : "rounded-none first:rounded-s-(--radius) last:rounded-e-(--radius) -ms-0.5 first:ms-0";
}
