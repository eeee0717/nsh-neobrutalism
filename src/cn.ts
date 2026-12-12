/** Recursive class input accepted by `cn`. */
export type ClassValue =
  | string
  | false
  | null
  | undefined
  | Record<string, boolean | undefined>
  | readonly ClassValue[];

function append(out: string, token: string): string {
  return out.length === 0 ? token : `${out} ${token}`;
}

function collect(value: ClassValue, out: string): string {
  if (!value) {
    return out;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed.length > 0 ? append(out, trimmed) : out;
  }
  if (Array.isArray(value)) {
    let next = out;
    for (let i = 0; i < value.length; i += 1) {
      next = collect(value[i], next);
    }
    return next;
  }
  let next = out;
  const map = value as Record<string, boolean | undefined>;
  for (const key in map) {
    if (Object.hasOwn(map, key) && map[key]) {
      const trimmed = key.trim();
      if (trimmed.length > 0) {
        next = append(next, trimmed);
      }
    }
  }
  return next;
}

/** Merge conditional, nested, and consumer-override Tailwind classes in order. */
export function cn(...inputs: ClassValue[]): string {
  let out = "";
  for (let i = 0; i < inputs.length; i += 1) {
    out = collect(inputs[i], out);
  }
  return out;
}
