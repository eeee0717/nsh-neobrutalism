export function normalizeFirstDayOfWeek(firstDayOfWeek: unknown): number {
  if (typeof firstDayOfWeek !== "number" || !Number.isFinite(firstDayOfWeek)) {
    return 0;
  }
  const int = Math.trunc(firstDayOfWeek);
  return ((int % 7) + 7) % 7;
}

export function calendarWeekdayColumn(
  isoDate: string | null | undefined,
  firstDayOfWeek: unknown,
): number {
  if (!isoDate) {
    return 0;
  }
  const date = new Date(`${isoDate}T12:00:00Z`);
  const day = date.getUTCDay();
  if (Number.isNaN(day)) {
    return 0;
  }
  const firstDay = normalizeFirstDayOfWeek(firstDayOfWeek);
  return (((day - firstDay) % 7) + 7) % 7;
}

export const CALENDAR_MONTH_GRID_WIDTH = 7 * 36;

export function normalizeNumberOfMonths(numberOfMonths: unknown): number {
  if (typeof numberOfMonths !== "number" || !Number.isFinite(numberOfMonths)) {
    return 1;
  }
  return Math.min(24, Math.max(1, Math.trunc(numberOfMonths)));
}

export function computeCalendarIdealWidth(numberOfMonths: unknown): number {
  const months = normalizeNumberOfMonths(numberOfMonths);
  return months * CALENDAR_MONTH_GRID_WIDTH + (months - 1) * 8 + 28;
}

export function computeCalendarCellWidth(containerWidth: number): number {
  if (!Number.isFinite(containerWidth) || containerWidth <= 0 || containerWidth >= CALENDAR_MONTH_GRID_WIDTH + 28) {
    return 36;
  }
  return Math.min(36, Math.max(1, Math.floor((containerWidth - 28) / 7)));
}

const MAX_OTP_SLOTS = 128;

export function normalizeOtpGroupCount(length: number, groups: unknown): number {
  const safeLen = Number.isFinite(length) && length >= 1 ? Math.min(MAX_OTP_SLOTS, Math.trunc(length)) : 1;
  const raw = typeof groups === "number" && Number.isFinite(groups) ? Math.trunc(groups) : 1;
  return Math.max(1, Math.min(safeLen, raw));
}

export function computeOtpGroupCounts(length: number, groups: unknown): number[] {
  const safeLen = Number.isFinite(length) && length >= 1 ? Math.min(MAX_OTP_SLOTS, Math.trunc(length)) : 1;
  const count = normalizeOtpGroupCount(safeLen, groups);
  const base = Math.floor(safeLen / count);
  const rem = safeLen % count;
  const out = new Array<number>(count);
  for (let i = 0; i < count; i += 1) {
    out[i] = base + (i < rem ? 1 : 0);
  }
  return out;
}

export function normalizeProgressPercentage(
  value: number | undefined,
  min = 0,
  max = 100,
): number {
  if (value === undefined || !Number.isFinite(value)) {
    return 0;
  }
  if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min) {
    return value >= max ? 100 : 0;
  }
  if (value <= min) return 0;
  if (value >= max) return 100;
  const span = max - min;
  const pct = Number.isFinite(span)
    ? ((value - min) / span) * 100
    : ((value / 2 - min / 2) / (max / 2 - min / 2)) * 100;
  if (!Number.isFinite(pct)) return 0;
  return Math.min(100, Math.max(0, pct));
}

export function indicatorBorderClass(percentage: number, indeterminate: boolean): string {
  if (indeterminate) {
    return "border-r-2 border-border";
  }
  return percentage > 0 && percentage < 100 ? "border-r-2 border-border" : "";
}

export interface SlideFrame {
  start: number;
  width: number;
}

export function nearestOffset(offsets: number[], target: number, period: number): number {
  if (offsets.length === 0 || !Number.isFinite(target)) {
    return 0;
  }
  let nearest = 0;
  let smallest = Infinity;
  const safePeriod = Number.isFinite(period) && period > 0 ? period : 0;
  for (let index = 0; index < offsets.length; index += 1) {
    const val = offsets[index];
    if (!Number.isFinite(val)) continue;
    const delta = Math.abs(val - target);
    const distance = safePeriod > 0 ? Math.min(delta, Math.abs(safePeriod - delta)) : delta;
    if (distance < smallest) {
      nearest = index;
      smallest = distance;
    }
  }
  return nearest;
}

export function rtlPageMap(frames: SlideFrame[], viewport: number, looping: boolean) {
  if (frames.length === 0) {
    return { toPhysical: [] as number[], toLogical: [] as number[] };
  }
  const safeViewport = Number.isFinite(viewport) && viewport > 0 ? viewport : 1;
  const sanitized = frames.map((f) => ({
    start: Number.isFinite(f.start) ? f.start : 0,
    width: Number.isFinite(f.width) && f.width > 0 ? f.width : 1,
  }));
  const ordered = sanitized.slice().sort((left, right) => left.start - right.start);
  const first = ordered[0];
  const last = ordered[ordered.length - 1];
  const span = last.start + last.width - first.start;
  const gap = ordered.length > 1 ? Math.max(0, ordered[1].start - first.start - first.width) : 0;
  let maxWidth = 0;
  for (let i = 0; i < ordered.length; i += 1) {
    if (ordered[i].width > maxWidth) maxWidth = ordered[i].width;
  }
  const period =
    looping && Number.isFinite(span + gap) && span + gap >= safeViewport + maxWidth - 0.5
      ? span + gap
      : 0;
  const offset = (value: number) =>
    period > 0
      ? ((value % period) + period) % period
      : Math.max(0, Math.min(value, Math.max(0, span - safeViewport)));
  const physical = ordered.map((frame) => offset(frame.start - first.start));
  const logical = ordered
    .slice()
    .reverse()
    .map((frame) => offset(frame.start + frame.width - first.start - safeViewport));
  return {
    toPhysical: logical.map((target) => nearestOffset(physical, target, period)),
    toLogical: physical.map((target) => nearestOffset(logical, target, period)),
  };
}
