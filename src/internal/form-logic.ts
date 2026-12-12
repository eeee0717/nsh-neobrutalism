export function isPromiseLike(value: unknown): value is PromiseLike<unknown> {
  return (
    value !== null &&
    (typeof value === "object" || typeof value === "function") &&
    typeof (value as { then?: unknown }).then === "function"
  );
}

export function normalizeMessage(message: unknown): string | undefined {
  if (typeof message !== "string") {
    return undefined;
  }
  const trimmed = message.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export interface SchemaIssueLike {
  readonly message: unknown;
  readonly path?: ReadonlyArray<PropertyKey | { readonly key: PropertyKey }>;
}

export interface SchemaResultLike {
  readonly issues?: ReadonlyArray<SchemaIssueLike>;
}

export function collectSchemaErrors(
  result: SchemaResultLike | undefined,
): Record<string, string> {
  const out: Record<string, string> = {};
  if (!result || !("issues" in result) || !result.issues) {
    return out;
  }
  for (const issue of result.issues) {
    const msg = normalizeMessage(issue.message);
    if (!msg) {
      continue;
    }
    const seg = issue.path?.[0];
    const key =
      seg === undefined
        ? ""
        : typeof seg === "object" && seg !== null && "key" in seg
          ? String(seg.key)
          : String(seg);
    if (!Object.hasOwn(out, key)) {
      out[key] = msg;
    }
  }
  return out;
}

export function collectFormErrors(
  result: Record<string, unknown> | undefined | null | void,
): Record<string, string> {
  const out: Record<string, string> = {};
  if (!result || typeof result !== "object") {
    return out;
  }
  for (const key of Object.keys(result)) {
    const msg = normalizeMessage(result[key]);
    if (msg) {
      out[key] = msg;
    }
  }
  return out;
}
