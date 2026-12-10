import { Text, type JSX } from "nsh";

/**
 * Recursively resolves function/array JSX children and drops empty primitives
 * (`undefined`, `null`, `false`, `""`), returning `null` when nothing renderable remains.
 */
export function resolveRenderableChildren(children: JSX.Element): JSX.Element | null {
  if (typeof children === "function") {
    return resolveRenderableChildren((children as () => JSX.Element)());
  }
  if (
    children === undefined ||
    children === null ||
    children === false ||
    children === ""
  ) {
    return null;
  }
  if (Array.isArray(children)) {
    const filtered = children
      .map((item) => resolveRenderableChildren(item))
      .filter((item): item is Exclude<JSX.Element, null | undefined | false> => item !== null);
    return filtered.length > 0 ? filtered : null;
  }
  return children;
}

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
