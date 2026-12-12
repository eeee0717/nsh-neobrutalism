export function defaultGetRowKey<T>(row: T, index: number): string {
  if (
    row !== null &&
    typeof row === "object" &&
    Object.hasOwn(row, "id") &&
    (typeof (row as { id?: unknown }).id === "string" ||
      typeof (row as { id?: unknown }).id === "number")
  ) {
    return String((row as unknown as { id: string | number }).id);
  }
  return String(index);
}

export function resolveRowKeyWith<T>(
  row: T,
  index: number,
  getRowKey?: (row: T, index: number) => string,
): string {
  return getRowKey ? getRowKey(row, index) : defaultGetRowKey(row, index);
}

export function readRowField<T>(row: T, key: string, columnIndex: number): unknown {
  if (Array.isArray(row)) {
    return columnIndex >= 0 ? row[columnIndex] : undefined;
  }
  if (row !== null && typeof row === "object" && Object.hasOwn(row, key)) {
    return (row as Record<string, unknown>)[key];
  }
  return undefined;
}

export function clampPage(value: number, maxPage: number): number {
  const safeMax = Number.isFinite(maxPage) && maxPage >= 1 ? Math.floor(maxPage) : 1;
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return 1;
  }
  return Math.min(Math.max(1, Math.floor(value)), safeMax);
}

export function normalizePageSize(value: unknown, fallback: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return fallback;
  }
  const floored = Math.floor(value);
  return floored >= 1 ? floored : fallback;
}

export function dedupeKeys(keys: readonly string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (!seen.has(k)) {
      seen.add(k);
      out.push(k);
    }
  }
  return out;
}

function isNullishSortValue(v: unknown): boolean {
  return (
    v === null ||
    v === undefined ||
    (typeof v === "number" && Number.isNaN(v)) ||
    (v instanceof Date && Number.isNaN(v.getTime()))
  );
}

function sortTypeRank(v: unknown): number {
  if (typeof v === "number") return 0;
  if (typeof v === "boolean") return 1;
  if (v instanceof Date) return 2;
  if (typeof v === "string") return 3;
  return 4;
}

export function defaultCompareValues(a: unknown, b: unknown): number {
  const aNull = isNullishSortValue(a);
  const bNull = isNullishSortValue(b);
  if (aNull && bNull) return 0;
  if (aNull) return 1;
  if (bNull) return -1;

  const rankA = sortTypeRank(a);
  const rankB = sortTypeRank(b);
  if (rankA !== rankB) {
    return rankA - rankB;
  }

  switch (rankA) {
    case 0:
      return (a as number) === (b as number)
        ? 0
        : (a as number) < (b as number)
          ? -1
          : 1;
    case 1:
      return Number(a) - Number(b);
    case 2: {
      const ta = (a as Date).getTime();
      const tb = (b as Date).getTime();
      return ta === tb ? 0 : ta < tb ? -1 : 1;
    }
    case 3:
      return (a as string).localeCompare(b as string);
    default:
      return String(a).localeCompare(String(b));
  }
}
