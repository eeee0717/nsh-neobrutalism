/** Recursive class input accepted by `cn`. */
export type ClassValue =
  | string
  | false
  | null
  | undefined
  | Record<string, boolean | undefined>
  | readonly ClassValue[];

function collect(value: ClassValue, tokens: string[]): void {
  if (!value) {
    return;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed.length > 0) {
      tokens.push(trimmed);
    }
    return;
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      collect(value[i], tokens);
    }
    return;
  }
  const map = value as Record<string, boolean | undefined>;
  for (const key of Object.keys(map)) {
    if (map[key]) {
      const trimmed = key.trim();
      if (trimmed.length > 0) {
        tokens.push(trimmed);
      }
    }
  }
}

/** Merge conditional, nested, and consumer-override Tailwind classes in order. */
export function cn(...inputs: ClassValue[]): string {
  const tokens: string[] = [];
  for (let i = 0; i < inputs.length; i += 1) {
    collect(inputs[i], tokens);
  }
  return tokens.join(" ");
}
