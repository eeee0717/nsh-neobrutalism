import { context, type ViewRef } from "nsh";

export interface FieldControlContextValue {
  invalid: () => boolean | undefined;
  describedBy: () => ViewRef | null | undefined;
}

/** Internal context propagating `Field` invalid and `accessibilityDescribedBy` defaults to nested form controls. */
export const FieldControlContext = context<FieldControlContextValue>({
  invalid: () => undefined,
  describedBy: () => undefined,
});

/** Resolve control-level `invalid` and `accessibilityDescribedBy` with `FieldControlContext` fallbacks. */
export function resolveFieldControl(
  getInvalid: () => boolean | undefined,
  getDescribedBy: () => ViewRef | null | undefined,
): {
  invalid: () => boolean | undefined;
  describedBy: () => ViewRef | null | undefined;
} {
  const ctx = FieldControlContext();
  return {
    invalid: () => {
      const explicit = getInvalid();
      return explicit !== undefined ? explicit : ctx.invalid();
    },
    describedBy: () => {
      const explicit = getDescribedBy();
      return explicit !== undefined ? explicit : ctx.describedBy();
    },
  };
}
