import { signal, split, Text, View, type JSX } from "nsh";
import {
  Calendar as BaseCalendar,
  type CalendarEntry,
  type CalendarItemKind,
  type CalendarProps as BaseCalendarProps,
  type CalendarValue,
  type DateMatcher,
} from "nsh/base";
import { Icon } from "nsh-icon";
import { ChevronLeft, ChevronRight } from "nsh-icon-lucide";
import { cn } from "../cn";
import {
  CALENDAR_MONTH_GRID_WIDTH,
  calendarWeekdayColumn,
  computeCalendarCellWidth,
  computeCalendarIdealWidth,
  normalizeNumberOfMonths,
} from "../internal/geometry";
import { mergeStyleProps } from "../internal/style";

export type { CalendarEntry, CalendarItemKind, CalendarValue, DateMatcher };

export interface CalendarProps extends BaseCalendarProps {
  /** Override the default `ChevronLeft` Chrome Icon for the previous month button. */
  previousIcon?: JSX.Element;
  /** Override the default `ChevronRight` Chrome Icon for the next month button. */
  nextIcon?: JSX.Element;
}

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const SHORT_MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const WEEKDAY_NAMES = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;

const CALENDAR_CONTAINER_CLASSES =
  "border-2 border-border rounded-(--radius) bg-background p-3 text-foreground shadow-[4px_4px_0_0_var(--border)]";

const CALENDAR_HEADER_CLASSES = "flex flex-row items-center justify-between pb-3.5";
const CALENDAR_SINGLE_BODY_CLASSES = "flex flex-col";
const CALENDAR_MULTI_BODY_CLASSES = "flex flex-row flex-wrap items-start justify-center gap-2";
const CALENDAR_MONTH_CLASSES = "flex flex-col gap-2";
const CALENDAR_ROW_CLASSES = "flex flex-row items-center justify-center";
const MONTH_GRID_WIDTH = CALENDAR_MONTH_GRID_WIDTH;

const CALENDAR_ITEM_CLASSES =
  "group p-0 flex items-center justify-center rounded-(--radius) text-sm font-medium text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 data-outside:opacity-50 disabled:opacity-50";

const DAY_CLASSES =
  "h-9 w-full items-center justify-center rounded-(--radius) border-2 border-border bg-secondary group-data-today:bg-transparent group-selected:bg-primary group-data-today:group-selected:bg-primary group-data-range-preview-middle:bg-primary/40 group-data-range-preview-start:bg-primary/60 group-data-range-preview-end:bg-primary/60";
const NAV_CLASSES =
  "size-7 items-center justify-center rounded-(--radius) border-2 border-border bg-secondary text-foreground";
const ITEM_TEXT_CLASSES = "text-sm font-medium text-foreground";

/**
 * Neobrutalist date & range calendar wrapping `nsh/base` `Calendar`.
 *
 * Supports single and `[start, end]` range selection, `numberOfMonths`, `firstDayOfWeek`,
 * `disabledMatcher`, `yearRange`, month/year picker views, full keyboard navigation,
 * and `previousIcon` / `nextIcon` Chrome Icon overrides.
 */
export function Calendar(props: CalendarProps) {
  const [own, rest] = split(props, [
    "previousIcon",
    "nextIcon",
    "numberOfMonths",
    "onLayout",
    "class",
    "headerClass",
    "bodyClass",
    "monthClass",
    "monthStyle",
    "rowClass",
    "itemClass",
    "renderItem",
  ]);

  const isMultiMonth = () => normalizeNumberOfMonths(own.numberOfMonths) > 1;
  const width = signal(0);
  const idealWidth = () => computeCalendarIdealWidth(own.numberOfMonths);
  const cellWidth = () => computeCalendarCellWidth(width());
  const navigationWidth = () => isMultiMonth() ? 28 : Math.max(28, cellWidth() * 2 - 6);

  const defaultRenderItem = (entry: CalendarEntry): JSX.Element => {
    switch (entry.kind) {
      case "previous":
        return (
          <View class="items-start" style={{ width: navigationWidth() }}>
            <View class={NAV_CLASSES}>
              {own.previousIcon ?? <Icon icon={ChevronLeft} size={16} />}
            </View>
          </View>
        );
      case "next":
        return (
          <View class="items-end" style={{ width: navigationWidth() }}>
            <View class={NAV_CLASSES}>
              {own.nextIcon ?? <Icon icon={ChevronRight} size={16} />}
            </View>
          </View>
        );
      case "monthToggle": {
        const monthName = MONTH_NAMES[entry.month - 1] ?? String(entry.month);
        return (
          <Text class={cn(ITEM_TEXT_CLASSES, "font-bold")}>
            {isMultiMonth() ? `${monthName} ${entry.year}` : monthName}
          </Text>
        );
      }
      case "yearToggle":
        return <Text class={cn(ITEM_TEXT_CLASSES, "font-bold")}>{String(entry.year)}</Text>;
      case "weekday":
        return (
          <View class="items-center justify-center" style={{ width: cellWidth() }}>
            <Text class="text-[13px] font-medium text-foreground">{WEEKDAY_NAMES[entry.value] ?? ""}</Text>
          </View>
        );
      case "month":
        return (
          <Text class={ITEM_TEXT_CLASSES}>
            {SHORT_MONTH_NAMES[entry.month - 1] ?? String(entry.month)}
          </Text>
        );
      case "year":
        return <Text class={cn(ITEM_TEXT_CLASSES, "px-2 py-1 group-selected:font-bold")}>{String(entry.value)}</Text>;
      case "day": {
        const column = calendarWeekdayColumn(entry.date, props.firstDayOfWeek);
        return (
          <View class={cn(
            DAY_CLASSES,
            column > 0 && "group-data-range-middle:rounded-s-none group-data-range-middle:border-s-0 group-data-range-end:rounded-s-none group-data-range-end:border-s-0",
            column < 6 && "group-data-range-middle:rounded-e-none group-data-range-middle:border-e-0 group-data-range-start:rounded-e-none group-data-range-start:border-e-0",
          )} style={{ width: cellWidth() }}>
            <Text class={ITEM_TEXT_CLASSES}>{String(entry.value)}</Text>
          </View>
        );
      }
    }
  };

  return (
    <BaseCalendar
      {...rest}
      numberOfMonths={own.numberOfMonths}
      onLayout={(event) => {
        width.set(event.bounds.size.width);
        own.onLayout?.(event);
      }}
      class={cn(CALENDAR_CONTAINER_CLASSES, isMultiMonth() ? `w-[${idealWidth()}px]` : "w-[280px]", "max-w-full", own.class)}
      headerClass={cn(CALENDAR_HEADER_CLASSES, isMultiMonth() && "flex-wrap", own.headerClass)}
      bodyClass={cn(
        isMultiMonth() ? CALENDAR_MULTI_BODY_CLASSES : CALENDAR_SINGLE_BODY_CLASSES,
        own.bodyClass,
      )}
      monthClass={cn(
        CALENDAR_MONTH_CLASSES,
        isMultiMonth() && "basis-[252px] shrink min-w-0 max-w-full",
        own.monthClass,
      )}
      monthStyle={mergeStyleProps(isMultiMonth() ? { maxWidth: MONTH_GRID_WIDTH } : undefined, own.monthStyle)}
      rowClass={cn(CALENDAR_ROW_CLASSES, own.rowClass)}
      itemClass={cn(CALENDAR_ITEM_CLASSES, own.itemClass)}
      renderItem={own.renderItem !== undefined ? own.renderItem : defaultRenderItem}
    />
  );
}
