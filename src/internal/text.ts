import type { JSX } from "nsh";

/**
 * Extract plain text from primitive `string | number` JSX children (including
 * nested arrays and zero-argument reactive accessors) for accessibility label
 * and description auto-linking. Returns `undefined` when no plain text exists.
 */
export function extractPlainText(children: JSX.Element): string | undefined {
  const parts: string[] = [];

  const collect = (node: unknown): void => {
    if (typeof node === "string") {
      parts.push(node);
      return;
    }
    if (typeof node === "number") {
      parts.push(String(node));
      return;
    }
    if (Array.isArray(node)) {
      for (const item of node) {
        collect(item);
      }
      return;
    }
    if (typeof node === "function") {
      try {
        collect((node as () => unknown)());
      } catch {
        // Ignore non-accessor component functions.
      }
    }
  };

  collect(children);
  const text = parts.join("").trim();
  return text.length > 0 ? text : undefined;
}
