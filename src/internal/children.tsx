import { Text, type JSX } from "nsh";

/**
 * Recursively wraps primitive `string | number` children (including reactive
 * function children and arrays) in `<Text>` with optional Tailwind classes so
 * host text styling and reactivity are preserved alongside element slots.
 */
export function wrapPrimitiveTextChildren(
  children: JSX.Element,
  textClass: string,
): JSX.Element {
  if (typeof children === "string" || typeof children === "number") {
    return textClass ? (
      <Text class={textClass}>{String(children)}</Text>
    ) : (
      <Text>{String(children)}</Text>
    );
  }
  if (Array.isArray(children)) {
    return children.map((child) => wrapPrimitiveTextChildren(child, textClass));
  }
  if (typeof children === "function") {
    const fn = children as () => JSX.Element;
    return () => wrapPrimitiveTextChildren(fn(), textClass);
  }
  return children;
}
