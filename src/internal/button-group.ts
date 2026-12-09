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
