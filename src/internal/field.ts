import { cleanup, context, effect, signal, type ViewRef } from "nsh";
import { resolveDescribedBy, resolveFieldControlValues } from "./pure-helpers";

export interface DescribedByRegistry {
  describedBy: () => ViewRef | null;
  setDescriptionRef: (node: ViewRef | undefined) => void;
  setErrorRef: (node: ViewRef | undefined) => void;
}

/** Create reactive `descriptionRef` and `errorRef` signals with error-first `describedBy` resolution. */
export function createDescribedByRegistry(): DescribedByRegistry {
  const descriptionRef = signal<ViewRef | undefined>(undefined);
  const errorRef = signal<ViewRef | undefined>(undefined);

  return {
    describedBy: () => resolveDescribedBy(errorRef(), descriptionRef()),
    setDescriptionRef: (node) => descriptionRef.set(node),
    setErrorRef: (node) => errorRef.set(node),
  };
}

/**
 * Bind a `ViewRef` setter to `cleanup`, optional `hasContent` clearing, and caller `ref`
 * forwarding for `FieldDescription`/`FieldError` and `FormDescription`/`FormMessage`.
 */
export function registerDescribedByRef(
  setTargetRef: (node: ViewRef | undefined) => void,
  getCallerRef: () => unknown,
  hasContent?: () => boolean,
): (node: ViewRef) => void {
  cleanup(() => {
    setTargetRef(undefined);
  });

  if (hasContent) {
    effect(() => {
      if (!hasContent()) {
        setTargetRef(undefined);
      }
    });
  }

  return (node: ViewRef) => {
    setTargetRef(node);
    const callerRef = getCallerRef();
    if (typeof callerRef === "function") {
      (callerRef as (el: ViewRef) => void)(node);
    }
  };
}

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
    invalid: () => resolveFieldControlValues(getInvalid(), undefined, ctx.invalid(), undefined).invalid,
    describedBy: () => resolveFieldControlValues(undefined, getDescribedBy(), undefined, ctx.describedBy()).describedBy,
  };
}
